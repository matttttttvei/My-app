import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';
import { MapBuilder } from './maps.js';
import { DeformableVehicle } from './vehicles.js';
import { VehicleAudio } from './audio.js';

function createOutdoorReflectionEnv(renderer, isNight = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 128);
  if (isNight) {
    skyGrad.addColorStop(0.0, '#040914');
    skyGrad.addColorStop(0.55, '#0b1830');
    skyGrad.addColorStop(0.92, '#16294a');
    skyGrad.addColorStop(1.0, '#1c2b42');
  } else {
    skyGrad.addColorStop(0.0, '#1e4e8c');
    skyGrad.addColorStop(0.55, '#4c88c4');
    skyGrad.addColorStop(0.92, '#a8c9e4');
    skyGrad.addColorStop(1.0, '#e6cfa8');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 512, 128);

  if (isNight) {
    const moonGrad = ctx.createRadialGradient(340, 56, 2, 340, 56, 36);
    moonGrad.addColorStop(0.0, 'rgba(220, 238, 255, 0.85)');
    moonGrad.addColorStop(0.4, 'rgba(130, 175, 235, 0.3)');
    moonGrad.addColorStop(1.0, 'rgba(130, 175, 235, 0.0)');
    ctx.fillStyle = moonGrad;
    ctx.fillRect(290, 10, 100, 100);
  } else {
    const sunGrad = ctx.createRadialGradient(340, 68, 4, 340, 68, 48);
    sunGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.95)');
    sunGrad.addColorStop(0.35, 'rgba(255, 220, 160, 0.45)');
    sunGrad.addColorStop(1.0, 'rgba(255, 220, 160, 0.0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(280, 10, 120, 118);
  }

  const gndGrad = ctx.createLinearGradient(0, 128, 0, 256);
  if (isNight) {
    gndGrad.addColorStop(0.0, '#101520');
    gndGrad.addColorStop(0.4, '#080b12');
    gndGrad.addColorStop(1.0, '#04060a');
  } else {
    gndGrad.addColorStop(0.0, '#3a424d');
    gndGrad.addColorStop(0.3, '#232830');
    gndGrad.addColorStop(1.0, '#14171c');
  }
  ctx.fillStyle = gndGrad;
  ctx.fillRect(0, 128, 512, 128);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return envTex;
}

// 6-speed automatic gearbox ratios
const AUTO_GEAR_RATIOS = [3.65, 2.38, 1.68, 1.24, 0.96, 0.78];

class CrashDriveEngine {
  constructor() {
    this.controls = {
      steer: 0,      // -1 (left) to +1 (right)
      gas: 0,        // 0 to 1
      brake: 0,      // 0 to 1
      handbrake: false,
    };

    this.controlMode = 'complex'; // 'complex' (P/R/N/D) | 'simple' (Gas / Reverse)
    this.steeringInputType = 'wheel'; // 'wheel' | 'arrows'
    this.gearMode = 'D';
    this.autoGear = 1;
    this.rpm = 850;
    this.speedKmh = 0;
    this.gForce = 0;
    this.gLat = 0;
    this.gLong = 0;
    this.brakeTemp = 0; // 0..1 brake disc heat
    this.smoothSteer = 0;
    this.prevVel = new THREE.Vector3();

    this.currentVehicleId = 'modular';
    this.currentMapId = 'proving';
    this.cameraMode = 'chase';
    this.slowMo = false;
    this.isNightMode = false;
    this.headlightsOn = true;
    this.modelStatus = 'loading';

    this.orbitYaw = 0.55;
    this.orbitPitch = 0.24;
    this.orbitDist = 6.6;
    this.cameraShake = 0;
    this.camPosSmooth = new THREE.Vector3(0, 3.5, 14);
    this.camLookSmooth = new THREE.Vector3(0, 1, 0);
    this.camInitialized = false;

    this.simTime = 0;
    this.lastFrameTime = performance.now();
    this.lastTelemetryPush = 0;
    this.shiftCooldown = 0;
    this.sputterTimer = 0;

    this.particles = [];
    this.audio = new VehicleAudio();

    this.initRenderer();
    this.initPhysics();
    this.initScene();
    this.initParticles();

    this.mapBuilder = new MapBuilder(this.scene, this.world, this.groundMat, this.defaultMat);
    this.car = new DeformableVehicle(
      this.scene,
      this.world,
      this.wheelMat,
      this.chassisMat,
      (status) => {
        this.modelStatus = status;
        this.pushTelemetry(true);
      }
    );

    this.spawnInfo = this.mapBuilder.build(this.currentMapId, this.isNightMode);
    this.car.spawn(
      this.currentVehicleId,
      this.spawnInfo.spawnPos,
      this.spawnInfo.spawnYaw,
      (pt, strength, speed) => this.onCarImpact(pt, strength, speed)
    );
    this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
    this.snapCameraToCar();

    this.exposeBridge();
    this.pushTelemetry(true);
    this.animate();
  }

  initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (_) {
      this.renderer = new THREE.WebGLRenderer({
        antialias: false,
        failIfMajorPerformanceCaveat: false,
      });
    }

    const w = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 800);
    const h = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 600);

    // Cap pixel ratio to 1.3 for silky 60 FPS on high-DPI mobile screens
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.3));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;
    document.body.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.15, 1450);

    const handleResize = () => {
      const rw = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 800);
      const rh = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 600);
      this.camera.aspect = rw / rh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(rw, rh);
    };
    window.addEventListener('resize', handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(handleResize).observe(document.body);
    }
  }

  initPhysics() {
    this.world = new CANNON.World();
    // Strong grounded gravity so heavy cars feel genuinely planted on asphalt, never floaty
    this.world.gravity.set(0, -16.8, 0);
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.defaultContactMaterial.friction = 0.45;
    this.world.defaultContactMaterial.restitution = 0.05;

    this.groundMat = new CANNON.Material('ground');
    this.wheelMat = new CANNON.Material('wheel');
    this.chassisMat = new CANNON.Material('chassis');
    this.defaultMat = new CANNON.Material('prop');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.wheelMat, this.groundMat, {
        friction: 0.72,
        restitution: 0.0,
        contactEquationStiffness: 1.4e7,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.chassisMat, this.groundMat, {
        friction: 0.48,
        restitution: 0.04,
      })
    );
  }

  initScene() {
    this.scene = new THREE.Scene();

    try {
      this.dayEnv = createOutdoorReflectionEnv(this.renderer, false);
      this.nightEnv = createOutdoorReflectionEnv(this.renderer, true);
    } catch (_) {
      this.dayEnv = null;
      this.nightEnv = null;
    }

    // Balanced sky + ground hemisphere fill
    this.hemiLight = new THREE.HemisphereLight(0xaad4f5, 0x2d362a, 0.62);
    this.scene.add(this.hemiLight);

    // Primary angled sunlight (1024 shadow map for 4x faster mobile GPU shadow pass)
    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.45);
    this.sunLight.position.set(46, 38, 32);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 6;
    this.sunLight.shadow.camera.far = 150;
    const d = 38;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Cool sky rim-fill for crisp panel sculpting & normal-map micro-contrast
    this.rimLight = new THREE.DirectionalLight(0x8bb8e8, 0.45);
    this.rimLight.position.set(-44, 24, -36);
    this.scene.add(this.rimLight);

    this.applyTimeOfDay(false);
  }

  applyTimeOfDay(isNight) {
    this.isNightMode = !!isNight;
    if (this.isNightMode) {
      this.scene.background = new THREE.Color(0x050914);
      this.scene.fog = new THREE.Fog(0x081022, 130, 580);
      if (this.nightEnv) this.scene.environment = this.nightEnv;
      this.hemiLight.color.setHex(0x284778);
      this.hemiLight.groundColor.setHex(0x090c14);
      this.hemiLight.intensity = 0.28;
      this.sunLight.color.setHex(0x8eb8f0);
      this.sunLight.intensity = 0.52;
      this.rimLight.color.setHex(0x3a5a8c);
      this.rimLight.intensity = 0.22;
      this.renderer.toneMappingExposure = 1.08;
    } else {
      this.scene.background = new THREE.Color(0x4a82bc);
      this.scene.fog = new THREE.Fog(0x88b4da, 220, 860);
      if (this.dayEnv) this.scene.environment = this.dayEnv;
      this.hemiLight.color.setHex(0xaad4f5);
      this.hemiLight.groundColor.setHex(0x2d362a);
      this.hemiLight.intensity = 0.62;
      this.sunLight.color.setHex(0xfff1d6);
      this.sunLight.intensity = 2.45;
      this.rimLight.color.setHex(0x8bb8e8);
      this.rimLight.intensity = 0.45;
      this.renderer.toneMappingExposure = 0.94;
    }

    if (this.mapBuilder) {
      this.mapBuilder.setNightMode(this.isNightMode);
    }
    if (this.car) {
      this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
    }
  }

  initParticles() {
    this.sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.24);
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    this.glassGeo = new THREE.BoxGeometry(0.07, 0.07, 0.02);
    this.glassShardMat = new THREE.MeshBasicMaterial({
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.85,
    });
    this.smokeGeo = new THREE.SphereGeometry(0.28, 7, 7);
    this.smokeMat = new THREE.MeshBasicMaterial({
      color: 0x6b7280,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.steamMat = new THREE.MeshBasicMaterial({
      color: 0xf1f5f9,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    this.tireSmokeMat = new THREE.MeshBasicMaterial({
      color: 0xd1d5db,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
    this.brickDustMat = new THREE.MeshBasicMaterial({
      color: 0xb95c43,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
    });
  }

  spawnBrickDust(worldPt, count, strength) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 130) break;
      const mat = this.brickDustMat.clone();
      const mesh = new THREE.Mesh(this.smokeGeo, mat);
      mesh.position.set(
        worldPt.x + (Math.random() - 0.5) * 2.6,
        Math.max(0.4, worldPt.y + (Math.random() - 0.3) * 1.8),
        worldPt.z + (Math.random() - 0.5) * 1.2
      );
      mesh.scale.setScalar(0.85 + strength * 0.75);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * (3.5 + strength * 4.5),
          1.4 + Math.random() * (2.6 + strength * 2.4),
          (Math.random() - 0.5) * (3.5 + strength * 4.5)
        ),
        life: 0.85 + Math.random() * 0.55,
        maxLife: 1.4,
        gravity: 0.9,
        isSmoke: true,
      });
    }
  }

  spawnSparks(worldPt, count, strength) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length > 130) break;
      const isGlass = strength > 0.45 && i % 4 === 0;
      const mesh = new THREE.Mesh(
        isGlass ? this.glassGeo : this.sparkGeo,
        isGlass ? this.glassShardMat : this.sparkMat
      );
      mesh.position.copy(worldPt);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * (8 + strength * 12),
        2.5 + Math.random() * (6 + strength * 8),
        (Math.random() - 0.5) * (8 + strength * 12)
      );
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel,
        life: 0.35 + Math.random() * 0.45,
        maxLife: 0.8,
        gravity: 16,
        isSmoke: false,
      });
    }
  }

  spawnSmoke(worldPt, style = 'engine') {
    if (this.particles.length > 105) return;
    let mat;
    if (style === 'tire') {
      mat = this.tireSmokeMat.clone();
    } else if (style === 'steam') {
      mat = this.steamMat.clone();
    } else {
      mat = this.smokeMat.clone();
      if (style === 'black') mat.color.setHex(0x18181b);
      if (style === 'brake') mat.color.setHex(0x9ca3af);
    }
    const mesh = new THREE.Mesh(this.smokeGeo, mat);
    mesh.position.copy(worldPt);
    mesh.scale.setScalar(style === 'brake' ? 0.42 : style === 'tire' ? 0.65 : 0.72);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.9,
        style === 'tire' || style === 'brake' ? 0.8 : 2.1 + Math.random() * 1.1,
        (Math.random() - 0.5) * 0.9
      ),
      life: style === 'tire' || style === 'brake' ? 0.5 : 1.05,
      maxLife: style === 'tire' || style === 'brake' ? 0.5 : 1.05,
      gravity: -0.45,
      isSmoke: true,
    });
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        if (p.isSmoke) p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      if (p.isSmoke) {
        const progress = 1 - p.life / p.maxLife;
        p.mesh.scale.setScalar(0.65 + progress * 2.3);
        p.mesh.material.opacity = (1 - progress) * 0.42;
      } else {
        p.mesh.lookAt(p.mesh.position.clone().add(p.vel));
      }
    }
  }

  onCarImpact(worldPt, strength, impactSpeed) {
    this.cameraShake = Math.min(0.85, this.cameraShake + strength * 0.75);
    this.spawnSparks(worldPt, Math.floor(6 + strength * 18), strength);
    this.audio.playImpact(strength);
    this.pushTelemetry(true);
  }

  getEngineStage() {
    const e = this.car.damage.engine;
    if (e >= 0.85) return 'CRIT'; // Отказ езды
    if (e >= 0.55) return 'MID';  // Сильно снижена скорость и хуже управление
    if (e >= 0.25) return 'MIN';  // Только ухудшается управление
    return 'OK';
  }

  stepDrivetrain(dt) {
    const vehicle = this.car.vehicle;
    const body = this.car.chassisBody;
    const spec = this.car.spec;
    if (!vehicle || !body) return;

    // Forward & lateral velocity in car local frame (car faces -Z)
    const invQ = body.quaternion.inverse();
    const localVel = new CANNON.Vec3();
    invQ.vmult(body.velocity, localVel);
    const forwardSpeedMs = -localVel.z;
    const lateralSpeedMs = Math.abs(localVel.x);
    this.speedKmh = Math.abs(forwardSpeedMs) * 3.6;

    // Accurate 2D G-force vector in car local space (lateral & longitudinal)
    const curVel = new THREE.Vector3(body.velocity.x, body.velocity.y, body.velocity.z);
    if (dt > 0.002) {
      const worldAccel = new CANNON.Vec3(
        (curVel.x - this.prevVel.x) / dt,
        (curVel.y - this.prevVel.y) / dt,
        (curVel.z - this.prevVel.z) / dt
      );
      const localAccel = new CANNON.Vec3();
      invQ.vmult(worldAccel, localAccel);
      const rawLatG = Math.max(-3.5, Math.min(3.5, -localAccel.x / 9.81));
      const rawLongG = Math.max(-3.5, Math.min(3.5, localAccel.z / 9.81));
      const rawMagG = Math.min(6.0, Math.hypot(localAccel.x, localAccel.y, localAccel.z) / 9.81);
      const gAlpha = 1 - Math.exp(-10 * dt);
      this.gLat += (rawLatG - this.gLat) * gAlpha;
      this.gLong += (rawLongG - this.gLong) * gAlpha;
      this.gForce += (rawMagG - this.gForce) * gAlpha;
    }
    this.prevVel.copy(curVel);

    // 3-Tier Engine Damage System: OK / MIN / MID / CRIT
    const engineStage = this.getEngineStage();
    const isCrit = engineStage === 'CRIT';
    const isMid = engineStage === 'MID';
    const isMin = engineStage === 'MIN';

    // Radiator leak gradually heats/damages engine when revving hard
    if (this.car.damage.radiator > 0.45 && this.rpm > spec.maxRpm * 0.55 && !isCrit) {
      this.car.damage.engine = Math.min(0.95, this.car.damage.engine + dt * 0.018);
    }

    const { steer, gas, brake, handbrake } = this.controls;

    // Realistic brake disc thermal simulation: hard braking from 140 km/h visibly glows rotors red-orange!
    const brakingLoad = Math.max(brake, handbrake ? 0.85 : 0);
    if (brakingLoad > 0.08 && this.speedKmh > 10) {
      const speedHeat = Math.pow(this.speedKmh / 88, 1.25);
      const heatRate = brakingLoad * (0.28 + speedHeat * 0.78);
      this.brakeTemp = Math.min(1.0, this.brakeTemp + heatRate * dt);
    } else {
      const coolRate = 0.04 + (this.speedKmh / 240) * 0.075;
      this.brakeTemp = Math.max(0.0, this.brakeTemp - coolRate * dt);
    }
    this.car.setBrakeHeat(this.brakeTemp);

    // Subtle realistic brake fade when discs overheat past 84%
    const brakeFade = this.brakeTemp > 0.84 ? 1.0 - ((this.brakeTemp - 0.84) / 0.16) * 0.28 : 1.0;

    // Input-aware steering response:
    // - Arrows: smooth progressive ramp so short taps gently nudge the lane instead of jerking!
    // - Wheel: crisp direct 1:1 tracking (already analog from thumb) with zero sluggish lag!
    const steeringAwayFromCenter =
      Math.abs(steer) > Math.abs(this.smoothSteer) &&
      Math.sign(steer) === Math.sign(this.smoothSteer || steer);
    let steerRate;
    if (this.steeringInputType === 'arrows') {
      if (steeringAwayFromCenter) {
        const baseInRate = Math.max(1.8, 3.5 - this.speedKmh / 75);
        steerRate = isMid ? baseInRate * 0.55 : isMin ? baseInRate * 0.72 : baseInRate;
      } else {
        steerRate = isMid ? 4.4 : 7.8;
      }
    } else {
      steerRate = isMid ? 4.5 : isMin ? 7.5 : 15.0;
    }
    this.smoothSteer += (steer - this.smoothSteer) * (1 - Math.exp(-steerRate * dt));
    if (Math.abs(steer) < 0.005 && Math.abs(this.smoothSteer) < 0.008) {
      this.smoothSteer = 0;
    }

    let extraPull = this.car.wheelBentSteer;
    if (isMin) {
      extraPull += 0.045 + Math.sin(this.simTime * 5.2) * 0.02 * Math.min(1, this.speedKmh / 40);
    } else if (isMid) {
      extraPull += 0.095 + Math.sin(this.simTime * 8.5) * 0.04 * Math.min(1, this.speedKmh / 30);
    }
    // Blown tire pulls vehicle to that side
    if (this.car.wheelBurst[0] || this.car.wheelBurst[2]) extraPull += 0.075;
    if (this.car.wheelBurst[1] || this.car.wheelBurst[3]) extraPull -= 0.075;

    // Realistic speed-sensitive steering angle: tight turning at low speed, rock-steady highway stability at 140+ km/h!
    const speedAngleScale = 0.20 + 0.80 * Math.exp(-this.speedKmh / 58);
    const cannonSteer = -this.smoothSteer * spec.maxSteer * speedAngleScale + extraPull;
    vehicle.setSteeringValue(cannonSteer, 0);
    vehicle.setSteeringValue(cannonSteer, 1);

    // Count grounded wheels for downforce & ESP/ABS stability
    let groundedWheels = 0;
    for (let i = 0; i < 4; i++) {
      if (vehicle.wheelInfos[i]?.isInContact) groundedWheels++;
    }

    // Heavy aerodynamic + mechanical downforce keeps cars planted firmly on asphalt at speed
    if (groundedWheels >= 2 && this.speedKmh > 18) {
      const downforce = Math.min(28000, forwardSpeedMs * forwardSpeedMs * 5.4);
      body.applyLocalForce(new CANNON.Vec3(0, -downforce, 0), new CANNON.Vec3(0, 0, 0));
    }

    // Active ESP + ABS Straight-Line Stabilizer: kills unrealistic skating & spinouts when braking from 140+ km/h!
    if (groundedWheels >= 3 && !handbrake && this.speedKmh > 12) {
      const isHardBraking = brake > 0.12 && this.speedKmh > 25;
      // Gently damp uncommanded lateral slide so tires feel glued to asphalt
      const latDampStrength = isHardBraking ? 4.8 : 2.6;
      const latFactor = Math.exp(-latDampStrength * dt);
      const dampedLocalX = localVel.x * latFactor;
      const deltaLocalX = dampedLocalX - localVel.x;
      if (Math.abs(deltaLocalX) > 0.0005) {
        const deltaWorld = new CANNON.Vec3();
        body.quaternion.vmult(new CANNON.Vec3(deltaLocalX, 0, 0), deltaWorld);
        body.velocity.vadd(deltaWorld, body.velocity);
      }

      // Prevent violent yaw spinout during high-speed braking or quick taps
      const maxDesiredYaw = Math.abs(this.smoothSteer) * (1.25 + Math.min(1.0, this.speedKmh / 55)) + 0.12;
      if (isHardBraking && Math.abs(this.smoothSteer) < 0.22) {
        body.angularVelocity.y *= Math.exp(-9.5 * dt);
      } else if (Math.abs(body.angularVelocity.y) > maxDesiredYaw) {
        const excess = body.angularVelocity.y - Math.sign(body.angularVelocity.y) * maxDesiredYaw;
        body.angularVelocity.y -= excess * (1 - Math.exp(-7.5 * dt));
      }
    }

    let engineForce = 0;
    let brakeForce = 0;
    let rearBrakeExtra = handbrake ? spec.maxBrakeForce * 0.95 * brakeFade : 0;
    let brakeLightsOn = handbrake;
    let reverseLightsOn = false;

    const maxRpm = spec.maxRpm;
    const idleRpm = 850;
    const hasGearboxSlip = this.car.damage.gearbox > 0.42;

    if (this.shiftCooldown > 0) this.shiftCooldown -= dt;

    // Power & top speed multipliers strictly following user's 3 tiers:
    // MIN: only steering degrades (100% power & speed)
    // MID: noticeably lower speed (~55%) & power (~58%) + worse steering + misfire
    // CRIT: total drive failure (cannot drive)
    const powerScale = isCrit ? 0 : isMid ? 0.56 : 1.0;
    const speedLimitScale = isCrit ? 0 : isMid ? 0.54 : 1.0;

    // Occasional engine misfire stutter in MID stage
    let sputterMult = 1.0;
    if (isMid && (gas > 0.2 || (this.controlMode === 'simple' && brake > 0.2))) {
      this.sputterTimer += dt;
      if (Math.sin(this.sputterTimer * 13.5) > 0.68) {
        sputterMult = 0.25;
      }
    }

    const baseTopSpeed =
      spec.id === 'ferrari'
        ? 74
        : spec.id === 'drift'
          ? 68
          : spec.id === 'modular'
            ? 64
            : spec.id === 'sedan'
              ? 54
              : spec.id === 'truck'
                ? 42
                : 48;
    const maxTopSpeed = baseTopSpeed * speedLimitScale;

    const runForwardAutoDrive = (throttle) => {
      const fwdSpeed = Math.max(0, forwardSpeedMs);
      const ratio = AUTO_GEAR_RATIOS[this.autoGear - 1];
      const drivenRpm = idleRpm + fwdSpeed * 78 * ratio + throttle * 750;
      const targetRpm = Math.min(maxRpm, Math.max(idleRpm, drivenRpm));
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 11);

      const upshiftPoint = maxRpm * (throttle > 0.75 ? 0.88 : 0.66);
      const downshiftPoint = maxRpm * (throttle > 0.8 ? 0.48 : 0.31);

      if (this.shiftCooldown <= 0) {
        if (this.rpm > upshiftPoint && this.autoGear < 6 && fwdSpeed > 3) {
          this.autoGear++;
          this.rpm *= 0.72;
          this.shiftCooldown = hasGearboxSlip ? 0.85 : 0.42;
          this.audio.playGearShift();
        } else if ((this.rpm < downshiftPoint || fwdSpeed < 2.5) && this.autoGear > 1) {
          this.autoGear--;
          this.rpm = Math.min(maxRpm * 0.85, this.rpm * 1.28);
          this.shiftCooldown = hasGearboxSlip ? 0.72 : 0.35;
          this.audio.playGearShift();
        }
      }

      const gearMultiplier = 0.54 + (ratio / 3.65) * 0.74;
      const slipCut = hasGearboxSlip && this.shiftCooldown > 0.35 ? 0.25 : 1.0;

      // NO auto-creep! Vehicle drives ONLY when player actively presses throttle!
      if (throttle > 0.02 && fwdSpeed < maxTopSpeed) {
        engineForce = throttle * spec.maxEngineForce * gearMultiplier * powerScale * sputterMult * slipCut;
      }
    };

    const runReverseDrive = (revThrottle) => {
      const revSpeed = Math.max(0, -forwardSpeedMs);
      const wheelRpm = revSpeed * 240 * 3.4;
      const targetRpm = Math.max(idleRpm + revThrottle * 1600, Math.min(maxRpm, idleRpm + wheelRpm));
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 10);
      reverseLightsOn = true;

      // NO auto-creep! Reverses ONLY when pedal is actively pressed!
      if (revThrottle > 0.02 && revSpeed < 15.0 * speedLimitScale) {
        engineForce = -revThrottle * spec.maxEngineForce * 0.72 * powerScale * sputterMult;
      }
    };

    if (isCrit) {
      this.rpm = Math.max(0, this.rpm - 2600 * dt);
      brakeForce = Math.max(brake * spec.maxBrakeForce * brakeFade, 22);
      brakeLightsOn = brake > 0.06 || handbrake;
    } else if (this.controlMode === 'simple') {
      // SIMPLE MODE: Gas = Drive Forward (brakes if rolling backward); Brake/Back = Brake -> Auto Reverse!
      if (gas > 0.02) {
        this.gearMode = 'D';
        if (forwardSpeedMs < -0.6) {
          brakeForce = gas * spec.maxBrakeForce * brakeFade;
          brakeLightsOn = true;
          this.rpm += (idleRpm - this.rpm) * Math.min(1, dt * 10);
        } else {
          runForwardAutoDrive(gas);
        }
      } else if (brake > 0.02) {
        if (forwardSpeedMs > 1.0) {
          // Moving forward: apply strong ABS service brakes first
          this.gearMode = 'D';
          brakeForce = brake * spec.maxBrakeForce * brakeFade;
          brakeLightsOn = true;
          this.rpm += (idleRpm - this.rpm) * Math.min(1, dt * 10);
        } else {
          // Stopped or rolling backward: seamlessly engage Reverse
          this.gearMode = 'R';
          runReverseDrive(brake);
        }
      } else {
        // Coasting / stationary: hold firmly still when nearly stopped
        this.rpm += (idleRpm - this.rpm) * Math.min(1, dt * 8);
        if (this.speedKmh < 3.5) {
          brakeForce = 18;
        } else {
          brakeForce = 6.0;
        }
        reverseLightsOn = this.gearMode === 'R' && forwardSpeedMs < -0.2;
      }
    } else {
      // COMPLEX MODE (P / R / N / D) — ZERO AUTO-CREEP!
      brakeForce = brake * spec.maxBrakeForce * brakeFade;
      brakeLightsOn = brake > 0.06 || handbrake;

      if (this.gearMode === 'P') {
        // Gentle holding brake + direct Center-of-Mass damping so parking next to a wall NEVER pitches the hood up!
        brakeForce = 20;
        const parkDamp = Math.exp(-12 * dt);
        body.velocity.x *= parkDamp;
        body.velocity.z *= parkDamp;
        if (body.velocity.y > 0.25) body.velocity.y *= 0.35;
        body.angularVelocity.scale(Math.exp(-15 * dt), body.angularVelocity);

        const targetRpm = idleRpm + gas * (maxRpm * 0.88 - idleRpm);
        this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 8);
      } else if (this.gearMode === 'N') {
        engineForce = 0;
        const targetRpm = idleRpm + gas * (maxRpm * 0.92 - idleRpm);
        this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 8);
        if (this.speedKmh < 3.5 && brake < 0.05) {
          brakeForce = Math.max(brakeForce, 14);
        }
      } else if (this.gearMode === 'R') {
        reverseLightsOn = true;
        if (forwardSpeedMs > 0.8 && gas > 0.08) {
          brakeForce = Math.max(brakeForce, spec.maxBrakeForce * 0.72);
          this.rpm += (idleRpm - this.rpm) * Math.min(1, dt * 10);
        } else {
          runReverseDrive(gas);
        }
        if (gas <= 0.02 && brake < 0.05) {
          brakeForce = Math.max(brakeForce, this.speedKmh < 3.5 ? 18 : 6.0);
        }
      } else {
        // 'D' — 6-Speed Automatic Transmission (strictly moves ONLY when gas > 0.02!)
        if (forwardSpeedMs < -0.8 && gas > 0.08) {
          brakeForce = Math.max(brakeForce, spec.maxBrakeForce * 0.72);
          this.rpm += (idleRpm - this.rpm) * Math.min(1, dt * 10);
        } else {
          runForwardAutoDrive(gas);
        }
        if (gas <= 0.02 && brake < 0.05) {
          brakeForce = Math.max(brakeForce, this.speedKmh < 3.5 ? 18 : 6.0);
        }
      }
    }

    // Apply drive force (AWD vs RWD)
    if (spec.awd) {
      for (let i = 0; i < 4; i++) {
        vehicle.applyEngineForce(engineForce * 0.56, i);
      }
    } else {
      vehicle.applyEngineForce(0, 0);
      vehicle.applyEngineForce(0, 1);
      vehicle.applyEngineForce(engineForce, 2);
      vehicle.applyEngineForce(engineForce, 3);
    }

    // Apply ABS-balanced service brakes (stronger front, stable non-locking rear) + handbrake
    const absMod = !handbrake && brakeForce > 40 && this.speedKmh > 25 ? 0.94 + Math.sin(this.simTime * 55) * 0.06 : 1.0;
    vehicle.setBrake(brakeForce * 1.02 * absMod, 0);
    vehicle.setBrake(brakeForce * 1.02 * absMod, 1);
    vehicle.setBrake(brakeForce * 0.56 * absMod + rearBrakeExtra, 2);
    vehicle.setBrake(brakeForce * 0.56 * absMod + rearBrakeExtra, 3);

    // Update wheel grip: strong asphalt traction with rear stability bias (handbrake releases rear for drifts)
    for (let i = 0; i < 4; i++) {
      let grip = i < 2 ? spec.frictionSlip : spec.frictionSlip * 1.15;
      if (i >= 2 && handbrake) grip *= 0.26;
      if (this.car.wheelBurst[i]) grip *= 0.42;
      vehicle.wheelInfos[i].frictionSlip = grip;
    }

    // Update 3D tail/reverse lights, engine fan & interior steering wheel animation
    this.car.setLights(brakeLightsOn, reverseLightsOn);
    this.car.animateEngineParts(dt, isCrit ? 0 : this.rpm, this.smoothSteer);

    // Tire smoke & overheated brake smoke & flat tire sparks
    const slipScore =
      (handbrake && this.speedKmh > 18 ? 0.85 : 0) +
      Math.max(0, (lateralSpeedMs - 3.2) / 9.0) +
      (brake > 0.75 && this.speedKmh > 35 ? 0.55 : 0);

    if (slipScore > 0.45 && Math.random() < 0.45) {
      for (const idx of [2, 3]) {
        const wi = vehicle.wheelInfos[idx];
        if (wi && wi.isInContact) {
          const p = wi.worldTransform.position;
          this.spawnSmoke(new THREE.Vector3(p.x, p.y - spec.wheelRadius * 0.7, p.z), 'tire');
        }
      }
    }

    // Overheated brake disc smoke puffs
    if (this.brakeTemp > 0.62 && Math.random() < (this.brakeTemp - 0.5) * 0.55) {
      for (const idx of [0, 1]) {
        const wi = vehicle.wheelInfos[idx];
        if (wi) {
          const p = wi.worldTransform.position;
          this.spawnSmoke(new THREE.Vector3(p.x, p.y, p.z), 'brake');
        }
      }
    }

    // Blown tire scraping sparks at speed
    if (this.speedKmh > 25) {
      for (let i = 0; i < 4; i++) {
        if (this.car.wheelBurst[i] && Math.random() < 0.28) {
          const wi = vehicle.wheelInfos[i];
          if (wi && wi.isInContact) {
            const p = wi.worldTransform.position;
            this.spawnSparks(new THREE.Vector3(p.x, p.y - spec.wheelRadius * 0.8, p.z), 2, 0.25);
          }
        }
      }
    }

    // White radiator steam puffs from front grille
    if (this.car.damage.radiator > 0.45 && Math.random() < 0.36) {
      const radWorld = new THREE.Vector3(0, 0.35, -2.05)
        .applyQuaternion(this.car.chassisGroup.quaternion)
        .add(this.car.chassisGroup.position);
      this.spawnSmoke(radWorld, 'steam');
    }

    // Engine smoke (gray in MID, thick black in CRIT)
    if ((isMid || isCrit) && Math.random() < (isCrit ? 0.55 : 0.28)) {
      const hoodWorld = new THREE.Vector3(0, 0.58, -1.45)
        .applyQuaternion(this.car.chassisGroup.quaternion)
        .add(this.car.chassisGroup.position);
      this.spawnSmoke(hoodWorld, isCrit ? 'black' : 'engine');
    }

    this.audio.updateEngine(this.rpm, maxRpm, gas, slipScore, isCrit, spec.audioPitch);
  }

  snapCameraToCar() {
    const cg = this.car?.chassisGroup;
    if (!cg) return;
    const carPos = cg.position;
    const backDir = new THREE.Vector3(0, 0, 1).applyQuaternion(cg.quaternion);
    backDir.y = 0;
    if (backDir.lengthSq() < 0.01) backDir.set(0, 0, 1);
    backDir.normalize();

    this.camPosSmooth.copy(carPos).addScaledVector(backDir, 6.4);
    this.camPosSmooth.y = carPos.y + 2.55;
    this.camLookSmooth.copy(carPos).addScaledVector(backDir, -3.5);
    this.camLookSmooth.y = carPos.y + 0.85;
    this.camera.position.copy(this.camPosSmooth);
    this.camera.lookAt(this.camLookSmooth);
    this.camInitialized = true;
  }

  updateCamera(rawDt) {
    const cg = this.car.chassisGroup;
    if (!cg) return;

    const carPos = cg.position;
    const carQuat = cg.quaternion;

    // Keep shadow frustum smoothly locked to vehicle with texel quantization (prevents shadow flicker!)
    const snapX = Math.round(carPos.x * 2) / 2;
    const snapZ = Math.round(carPos.z * 2) / 2;
    const sunOffX = this.isNightMode ? -36 : 46;
    const sunOffY = this.isNightMode ? 48 : 38;
    const sunOffZ = this.isNightMode ? -28 : 32;
    this.sunLight.position.set(snapX + sunOffX, carPos.y + sunOffY, snapZ + sunOffZ);
    this.sunLight.target.position.set(snapX, carPos.y, snapZ);
    this.sunLight.target.updateMatrixWorld();

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();

    if (this.cameraMode === 'hood') {
      targetPos.set(0, 1.05, -0.35).applyQuaternion(carQuat).add(carPos);
      targetLook.set(0, 0.65, -8.5).applyQuaternion(carQuat).add(carPos);
      this.camera.position.copy(targetPos);
      this.camera.lookAt(targetLook);
    } else if (this.cameraMode === 'wheel') {
      // Close-up on front-left coilover spring, control arms, and glowing brake rotor!
      targetPos.set(-2.45, 0.36, -2.05).applyQuaternion(carQuat).add(carPos);
      targetLook.set(-0.78, -0.08, -1.32).applyQuaternion(carQuat).add(carPos);
      const aPos = 1 - Math.exp(-15 * rawDt);
      const aLook = 1 - Math.exp(-18 * rawDt);
      this.camPosSmooth.lerp(targetPos, aPos);
      this.camLookSmooth.lerp(targetLook, aLook);
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camLookSmooth);
    } else if (this.cameraMode === 'orbit') {
      const ox = Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const oy = Math.sin(this.orbitPitch) * this.orbitDist + 1.0;
      const oz = Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      targetPos.set(carPos.x + ox, Math.max(carPos.y + 0.4, carPos.y + oy), carPos.z + oz);
      targetLook.set(carPos.x, carPos.y + 0.55, carPos.z);
      const aPos = 1 - Math.exp(-12 * rawDt);
      this.camPosSmooth.lerp(targetPos, aPos);
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(targetLook);
    } else {
      // Ultra-smooth high-speed chase camera (zero jitter via interpolated chassis + exp damping!)
      const backDir = new THREE.Vector3(0, 0, 1).applyQuaternion(carQuat);
      backDir.y = 0;
      if (backDir.lengthSq() < 0.01) backDir.set(0, 0, 1);
      backDir.normalize();

      const speedDist = 6.2 + Math.min(2.1, this.speedKmh * 0.012);
      targetPos.copy(carPos).addScaledVector(backDir, speedDist);
      targetPos.y = carPos.y + 2.5;

      targetLook.copy(carPos).addScaledVector(backDir, -3.6);
      targetLook.y = carPos.y + 0.85;

      if (!this.camInitialized) {
        this.camPosSmooth.copy(targetPos);
        this.camLookSmooth.copy(targetLook);
        this.camInitialized = true;
      } else {
        // Frame-rate-independent tight tracking so car stays rock-steady at 200+ km/h!
        const posAlpha = 1 - Math.exp(-12.5 * rawDt);
        const lookAlpha = 1 - Math.exp(-18.0 * rawDt);
        this.camPosSmooth.lerp(targetPos, posAlpha);
        this.camLookSmooth.lerp(targetLook, lookAlpha);
      }

      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camLookSmooth);

      const targetFov = 58 + Math.min(15, this.speedKmh * 0.08);
      if (Math.abs(this.camera.fov - targetFov) > 0.08) {
        this.camera.fov += (targetFov - this.camera.fov) * (1 - Math.exp(-6.0 * rawDt));
        this.camera.updateProjectionMatrix();
      }
    }

    // Impact camera shake
    if (this.cameraShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake * 0.42;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.32;
      this.cameraShake *= Math.exp(-6.5 * rawDt);
    }
  }

  pushTelemetry(force = false) {
    const now = performance.now();
    if (!force && now - this.lastTelemetryPush < 50) return;
    this.lastTelemetryPush = now;

    if (!window.AndroidBridge || typeof window.AndroidBridge.onTelemetry !== 'function') return;

    const d = this.car.damage;
    const engineStage = this.getEngineStage();
    const flatTires = this.car.wheelBurst.filter(Boolean).length;
    const brokenLights = (this.car.headlightsBroken[0] ? 1 : 0) + (this.car.headlightsBroken[1] ? 1 : 0);

    const payload = {
      speedKmh: Math.round(this.speedKmh),
      rpm: Math.round(this.rpm),
      maxRpm: this.car.spec.maxRpm,
      gearMode: this.gearMode,
      autoGear: this.autoGear,
      damageTotal: Math.round(d.total * 100),
      damageFront: Math.round(d.front * 100),
      damageRear: Math.round(d.rear * 100),
      damageLeft: Math.round(d.left * 100),
      damageRight: Math.round(d.right * 100),
      engineHealth: Math.round(Math.max(0, 1 - d.engine) * 100),
      engineStage,
      brakeTemp: Math.round(this.brakeTemp * 100),
      radiatorLeak: d.radiator > 0.45,
      flatTires,
      brokenLights,
      gearboxSlip: d.gearbox > 0.42,
      suspension: this.car.getSuspensionCompressions().map((v) => Number(v.toFixed(2))),
      susp: this.car.getSuspensionCompressions().map((v) => Number(v.toFixed(2))),
      gForce: Number(this.gForce.toFixed(1)),
      gLat: Number(this.gLat.toFixed(2)),
      gLong: Number(this.gLong.toFixed(2)),
      isWrecked: engineStage === 'CRIT',
      modelStatus: this.modelStatus,
    };
    window.AndroidBridge.onTelemetry(JSON.stringify(payload));
  }

  exposeBridge() {
    window.CarSim = {
      setControls: (steer, gas, brake, handbrake) => {
        this.audio.unlock();
        this.controls.steer = Math.max(-1, Math.min(1, Number(steer) || 0));
        this.controls.gas = Math.max(0, Math.min(1, Number(gas) || 0));
        this.controls.brake = Math.max(0, Math.min(1, Number(brake) || 0));
        this.controls.handbrake = !!handbrake;
      },
      setControlMode: (mode, useArrows = false) => {
        this.audio.unlock();
        this.steeringInputType = useArrows ? 'arrows' : 'wheel';
        this.smoothSteer = 0;
        if (mode === 'simple' || mode === 'complex') {
          this.controlMode = mode;
          if (mode === 'simple') {
            this.gearMode = 'D';
            this.autoGear = 1;
          }
          this.pushTelemetry(true);
        }
      },
      setGearMode: (mode) => {
        this.audio.unlock();
        if (['P', 'R', 'N', 'D'].includes(mode) && mode !== this.gearMode) {
          this.gearMode = mode;
          if (mode === 'D') this.autoGear = 1;
          this.audio.playGearShift();
          this.pushTelemetry(true);
        }
      },
      setVehicle: (id) => {
        this.audio.unlock();
        this.currentVehicleId = id;
        this.brakeTemp = 0;
        this.smoothSteer = 0;
        this.prevVel.set(0, 0, 0);
        this.gForce = 0;
        this.gLat = 0;
        this.gLong = 0;
        if (this.gearMode === 'P') this.gearMode = 'D';
        this.car.spawn(
          id,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
        this.autoGear = 1;
        this.snapCameraToCar();
        this.pushTelemetry(true);
      },
      setMap: (mapId) => {
        this.audio.unlock();
        this.currentMapId = mapId;
        this.brakeTemp = 0;
        this.smoothSteer = 0;
        this.prevVel.set(0, 0, 0);
        this.gForce = 0;
        this.gLat = 0;
        this.gLong = 0;
        if (this.gearMode === 'P') this.gearMode = 'D';
        this.spawnInfo = this.mapBuilder.build(mapId, this.isNightMode);
        this.car.spawn(
          this.currentVehicleId,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
        this.snapCameraToCar();
        this.pushTelemetry(true);
      },
      setCamera: (mode) => {
        this.cameraMode = mode;
      },
      setTimeOfDay: (isNight) => {
        this.applyTimeOfDay(!!isNight);
        if (isNight && !this.headlightsOn) {
          this.headlightsOn = true;
          this.car.setHeadlightsEnabled(true, true);
        }
      },
      setHeadlights: (enabled) => {
        this.headlightsOn = !!enabled;
        this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
      },
      repairCar: () => {
        this.audio.unlock();
        this.brakeTemp = 0;
        this.prevVel.set(0, 0, 0);
        this.gForce = 0;
        this.gLat = 0;
        this.gLong = 0;
        this.car.repair(true);
        this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
        this.pushTelemetry(true);
      },
      resetCar: () => {
        this.audio.unlock();
        this.brakeTemp = 0;
        this.smoothSteer = 0;
        this.prevVel.set(0, 0, 0);
        this.gForce = 0;
        this.gLat = 0;
        this.gLong = 0;
        if (this.gearMode === 'P') this.gearMode = 'D';
        this.mapBuilder.resetDestructibles();
        this.car.spawn(
          this.currentVehicleId,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.car.setHeadlightsEnabled(this.headlightsOn, this.isNightMode);
        this.autoGear = 1;
        this.snapCameraToCar();
        this.pushTelemetry(true);
      },
      setSlowMo: (enabled) => {
        this.slowMo = !!enabled;
      },
      setSoundEnabled: (enabled) => {
        this.audio.unlock();
        this.audio.setEnabled(!!enabled);
      },
      setSuspensionTuning: (stiffness, height) => {
        this.car.setSuspensionTuning(Number(stiffness) || 1.0, Number(height) || 0.0);
      },
      orbitDrag: (dx, dy) => {
        this.orbitYaw -= dx * 0.008;
        this.orbitPitch = Math.max(0.06, Math.min(1.15, this.orbitPitch + dy * 0.006));
      },
    };
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const rawDt = Math.min(0.04, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    const timeScale = this.slowMo ? 0.25 : 1.0;
    const dt = rawDt * timeScale;
    this.simTime += dt;

    this.stepDrivetrain(dt);
    this.car.beginPhysicsStep();
    // Fixed 60Hz physics step with up to 4 substeps keeps high-speed (180-240 km/h) wall collisions crisp
    this.world.step(1 / 60, dt, 4);
    this.car.checkPostStepImpact(dt);
    this.mapBuilder.update(this.simTime, dt, this.car, (pt, count, str) =>
      this.spawnBrickDust(pt, count, str)
    );
    this.car.syncVisuals(dt);
    this.updateParticles(dt);
    this.updateCamera(rawDt);
    this.renderer.render(this.scene, this.camera);
    this.pushTelemetry(false);
  }
}

try {
  new CrashDriveEngine();
} catch (err) {
  if (window.AndroidBridge && typeof window.AndroidBridge.onEngineError === 'function') {
    window.AndroidBridge.onEngineError(String(err && err.message ? err.message : err));
  }
}
