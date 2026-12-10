import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';
import { MapBuilder } from './maps.js';
import { DeformableVehicle } from './vehicles.js';
import { VehicleAudio } from './audio.js';

function createOutdoorReflectionEnv(renderer) {
  // Realistic equirectangular sky-and-asphalt reflection map (eliminates white studio glare around cars!)
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Upper hemisphere: crisp azure sky -> warm horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 128);
  skyGrad.addColorStop(0.0, '#1e4e8c');
  skyGrad.addColorStop(0.55, '#4c88c4');
  skyGrad.addColorStop(0.92, '#a8c9e4');
  skyGrad.addColorStop(1.0, '#e6cfa8');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 512, 128);

  // Subtle warm sun reflection spot
  const sunGrad = ctx.createRadialGradient(340, 68, 4, 340, 68, 48);
  sunGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.95)');
  sunGrad.addColorStop(0.35, 'rgba(255, 220, 160, 0.45)');
  sunGrad.addColorStop(1.0, 'rgba(255, 220, 160, 0.0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(280, 10, 120, 118);

  // Lower hemisphere: dark grounded asphalt & hills reflection (gives car sides realistic contrast!)
  const gndGrad = ctx.createLinearGradient(0, 128, 0, 256);
  gndGrad.addColorStop(0.0, '#3a424d');
  gndGrad.addColorStop(0.3, '#232830');
  gndGrad.addColorStop(1.0, '#14171c');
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

    this.gearMode = 'D';   // 'P', 'R', 'N', 'D'
    this.autoGear = 1;     // 1..6 when in D
    this.rpm = 850;
    this.speedKmh = 0;
    this.gForce = 0;
    this.prevVel = new THREE.Vector3();

    this.currentVehicleId = 'ferrari';
    this.currentMapId = 'proving';
    this.cameraMode = 'chase'; // 'chase', 'hood', 'wheel', 'orbit'
    this.slowMo = false;
    this.modelStatus = 'loading';

    this.orbitYaw = 0.55;
    this.orbitPitch = 0.24;
    this.orbitDist = 6.6;
    this.cameraShake = 0;
    this.camPosSmooth = new THREE.Vector3(0, 3.5, 14);
    this.camLookSmooth = new THREE.Vector3(0, 1, 0);

    this.simTime = 0;
    this.lastFrameTime = performance.now();
    this.lastTelemetryPush = 0;
    this.shiftCooldown = 0;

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

    this.spawnInfo = this.mapBuilder.build(this.currentMapId);
    this.car.spawn(
      this.currentVehicleId,
      this.spawnInfo.spawnPos,
      this.spawnInfo.spawnYaw,
      (pt, strength, speed) => this.onCarImpact(pt, strength, speed)
    );

    this.exposeBridge();
    this.pushTelemetry(true);
    this.animate();
  }

  initRenderer() {
    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'default',
      });
    } catch (_) {
      this.renderer = new THREE.WebGLRenderer({
        antialias: false,
        failIfMajorPerformanceCaveat: false,
      });
    }

    const w = Math.max(1, window.innerWidth || document.documentElement.clientWidth || 800);
    const h = Math.max(1, window.innerHeight || document.documentElement.clientHeight || 600);

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    document.body.appendChild(this.renderer.domElement);

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.15, 1400);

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
    this.world.gravity.set(0, -9.82, 0);
    this.world.broadphase = new CANNON.SAPBroadphase(this.world);
    this.world.defaultContactMaterial.friction = 0.25;
    this.world.defaultContactMaterial.restitution = 0.12;

    this.groundMat = new CANNON.Material('ground');
    this.wheelMat = new CANNON.Material('wheel');
    this.chassisMat = new CANNON.Material('chassis');
    this.defaultMat = new CANNON.Material('prop');

    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.wheelMat, this.groundMat, {
        friction: 0.35,
        restitution: 0.0,
        contactEquationStiffness: 1000,
      })
    );
    this.world.addContactMaterial(
      new CANNON.ContactMaterial(this.chassisMat, this.groundMat, {
        friction: 0.35,
        restitution: 0.14,
      })
    );
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x4a82bc);
    // Clear, crisp visibility — very gentle atmospheric haze only far beyond 210m (no white veil!)
    this.scene.fog = new THREE.Fog(0x88b4da, 210, 820);

    // Realistic outdoor sky/asphalt reflection map (eliminates white plastic film around car paint/glass)
    try {
      this.scene.environment = createOutdoorReflectionEnv(this.renderer);
    } catch (_) {
      // Fallback to direct lights only
    }

    // Balanced natural afternoon sky + grounded shadow fill
    const hemi = new THREE.HemisphereLight(0xaad4f5, 0x2d362a, 0.62);
    this.scene.add(hemi);

    // Primary warm afternoon sunlight with crisp high-resolution shadow map
    this.sunLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    this.sunLight.position.set(42, 48, 30);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 180;
    const d = 48;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool sky rim-fill from opposite side so shadowed car panels stay sculpted & readable
    const rimLight = new THREE.DirectionalLight(0x8bb8e8, 0.45);
    rimLight.position.set(-40, 26, -35);
    this.scene.add(rimLight);
  }

  initParticles() {
    this.sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.22);
    this.sparkMat = new THREE.MeshBasicMaterial({ color: 0xffb703 });
    this.smokeGeo = new THREE.SphereGeometry(0.28, 7, 7);
    this.smokeMat = new THREE.MeshBasicMaterial({
      color: 0x6b7280,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    this.tireSmokeMat = new THREE.MeshBasicMaterial({
      color: 0xd1d5db,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    });
  }

  spawnSparks(worldPt, count, strength) {
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.sparkGeo, this.sparkMat);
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

  spawnSmoke(worldPt, isTire = false, dark = false) {
    if (this.particles.length > 90) return;
    const mat = isTire ? this.tireSmokeMat.clone() : this.smokeMat.clone();
    if (dark) mat.color.setHex(0x27272a);
    const mesh = new THREE.Mesh(this.smokeGeo, mat);
    mesh.position.copy(worldPt);
    mesh.scale.setScalar(isTire ? 0.65 : 0.75);
    this.scene.add(mesh);
    this.particles.push({
      mesh,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.9,
        isTire ? 0.7 : 1.9 + Math.random() * 1.1,
        (Math.random() - 0.5) * 0.9
      ),
      life: isTire ? 0.55 : 1.1,
      maxLife: isTire ? 0.55 : 1.1,
      gravity: -0.4,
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
        p.mesh.scale.setScalar(0.7 + progress * 2.4);
        p.mesh.material.opacity = (1 - progress) * 0.42;
      } else {
        p.mesh.lookAt(p.mesh.position.clone().add(p.vel));
      }
    }
  }

  onCarImpact(worldPt, strength, impactSpeed) {
    this.cameraShake = Math.min(1.0, this.cameraShake + strength * 0.85);
    this.spawnSparks(worldPt, Math.floor(8 + strength * 18), strength);
    this.audio.playImpact(strength);
    this.pushTelemetry(true);
  }

  stepDrivetrain(dt) {
    const vehicle = this.car.vehicle;
    const body = this.car.chassisBody;
    const spec = this.car.spec;
    if (!vehicle || !body) return;

    // Forward speed in car local frame (car faces -Z)
    const localVel = new CANNON.Vec3();
    body.quaternion.inverse().vmult(body.velocity, localVel);
    const forwardSpeedMs = -localVel.z; // positive when moving forward
    const lateralSpeedMs = Math.abs(localVel.x);
    this.speedKmh = Math.abs(forwardSpeedMs) * 3.6;

    // Compute G-force acceleration
    const curVel = new THREE.Vector3(body.velocity.x, body.velocity.y, body.velocity.z);
    if (dt > 0.001) {
      const accel = curVel.distanceTo(this.prevVel) / dt;
      this.gForce = this.gForce * 0.78 + (accel / 9.81) * 0.22;
    }
    this.prevVel.copy(curVel);

    const engineHealth = Math.max(0, 1 - this.car.damage.engine);
    const isWrecked = engineHealth < 0.08;
    const { steer, gas, brake, handbrake } = this.controls;

    // Speed-sensitive steering + damaged suspension pull
    const speedFactor = Math.max(0.32, 1.0 - this.speedKmh / 240);
    const cannonSteer = -steer * spec.maxSteer * speedFactor + this.car.wheelBentSteer;
    vehicle.setSteeringValue(cannonSteer, 0);
    vehicle.setSteeringValue(cannonSteer, 1);

    let engineForce = 0;
    let brakeForce = brake * spec.maxBrakeForce;
    let rearBrakeExtra = handbrake ? spec.maxBrakeForce * 1.45 : 0;

    const maxRpm = spec.maxRpm;
    const idleRpm = 850;

    if (this.shiftCooldown > 0) this.shiftCooldown -= dt;

    if (isWrecked) {
      this.rpm = Math.max(0, this.rpm - 2200 * dt);
      brakeForce = Math.max(brakeForce, 18);
    } else if (this.gearMode === 'P') {
      // Park: mechanical lock on wheels, free engine revving
      brakeForce = spec.maxBrakeForce * 2.2;
      const targetRpm = idleRpm + gas * (maxRpm * 0.88 - idleRpm);
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 8);
    } else if (this.gearMode === 'N') {
      // Neutral: free coasting & revving
      const targetRpm = idleRpm + gas * (maxRpm * 0.92 - idleRpm);
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 8);
    } else if (this.gearMode === 'R') {
      // Reverse gear
      const revSpeed = Math.max(0, -forwardSpeedMs);
      const wheelRpm = revSpeed * 240 * 3.4;
      const targetRpm = Math.max(idleRpm + gas * 1600, Math.min(maxRpm, idleRpm + wheelRpm));
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 10);

      // Automatic reverse creep when off brake + throttle acceleration
      const creep = brake < 0.05 && !handbrake && revSpeed < 2.2 ? 0.14 : 0;
      const effThrottle = Math.max(gas, creep);
      if (revSpeed < 14.5) {
        engineForce = -effThrottle * spec.maxEngineForce * 0.72 * (0.35 + engineHealth * 0.65);
      }
      // If rolling forward while in R and pressing gas, help brake first
      if (forwardSpeedMs > 1.0 && gas > 0.1) {
        brakeForce = Math.max(brakeForce, spec.maxBrakeForce * 0.65);
      }
    } else {
      // 'D' — Realistic 6-Speed Automatic Transmission!
      const fwdSpeed = Math.max(0, forwardSpeedMs);
      const ratio = AUTO_GEAR_RATIOS[this.autoGear - 1];
      const drivenRpm = idleRpm + fwdSpeed * 78 * ratio + gas * 750;
      const targetRpm = Math.min(maxRpm, Math.max(idleRpm, drivenRpm));
      this.rpm += (targetRpm - this.rpm) * Math.min(1, dt * 11);

      // Upshift / Downshift logic with kickdown
      const upshiftPoint = maxRpm * (gas > 0.75 ? 0.88 : 0.66);
      const downshiftPoint = maxRpm * (gas > 0.8 ? 0.48 : 0.31);

      if (this.shiftCooldown <= 0) {
        if (this.rpm > upshiftPoint && this.autoGear < 6 && fwdSpeed > 3) {
          this.autoGear++;
          this.rpm *= 0.72;
          this.shiftCooldown = 0.42;
          this.audio.playGearShift();
        } else if ((this.rpm < downshiftPoint || fwdSpeed < 2.5) && this.autoGear > 1) {
          this.autoGear--;
          this.rpm = Math.min(maxRpm * 0.85, this.rpm * 1.28);
          this.shiftCooldown = 0.35;
          this.audio.playGearShift();
        }
      }

      // Automatic idle creep forward when off brake (just like real АКПП!)
      const creep = brake < 0.05 && !handbrake && fwdSpeed < 2.5 ? 0.13 : 0;
      const effThrottle = Math.max(gas, creep);

      // Torque curve multiplied by current gear ratio
      const gearMultiplier = 0.48 + (ratio / 3.65) * 0.72;
      const maxTopSpeed = spec.id === 'ferrari' ? 68 : (spec.id === 'sedan' ? 52 : 44);
      if (fwdSpeed < maxTopSpeed) {
        engineForce = effThrottle * spec.maxEngineForce * gearMultiplier * (0.3 + engineHealth * 0.7);
      }

      // Gentle engine braking when coasting at speed
      if (gas < 0.04 && brake < 0.04 && fwdSpeed > 4.0) {
        brakeForce += 5.5;
      }
      // If rolling backward in D and pressing gas, help catch the roll
      if (forwardSpeedMs < -1.0 && gas > 0.1) {
        brakeForce = Math.max(brakeForce, spec.maxBrakeForce * 0.65);
      }
    }

    // Apply drive force (AWD vs RWD)
    if (spec.awd) {
      for (let i = 0; i < 4; i++) {
        vehicle.applyEngineForce(engineForce * 0.55, i);
      }
    } else {
      vehicle.applyEngineForce(0, 0);
      vehicle.applyEngineForce(0, 1);
      vehicle.applyEngineForce(engineForce, 2);
      vehicle.applyEngineForce(engineForce, 3);
    }

    // Apply brakes (front-biased service brake + rear handbrake lock)
    vehicle.setBrake(brakeForce * 1.15, 0);
    vehicle.setBrake(brakeForce * 1.15, 1);
    vehicle.setBrake(brakeForce * 0.85 + rearBrakeExtra, 2);
    vehicle.setBrake(brakeForce * 0.85 + rearBrakeExtra, 3);

    // Reduce rear grip during handbrake for crisp BeamNG drifts
    const rearSlip = handbrake ? spec.frictionSlip * 0.32 : spec.frictionSlip;
    vehicle.wheelInfos[2].frictionSlip = rearSlip;
    vehicle.wheelInfos[3].frictionSlip = rearSlip;

    // Update 3D tail & reverse lights
    this.car.setLights(brake > 0.06 || handbrake, this.gearMode === 'R');

    // Tire smoke & audio slip calculation
    const slipScore =
      (handbrake && this.speedKmh > 18 ? 0.85 : 0) +
      Math.max(0, (lateralSpeedMs - 3.2) / 9.0) +
      (brake > 0.75 && this.speedKmh > 35 ? 0.55 : 0);

    if (slipScore > 0.45 && Math.random() < 0.45) {
      for (const idx of [2, 3]) {
        const wi = vehicle.wheelInfos[idx];
        if (wi && wi.isInContact) {
          const p = wi.worldTransform.position;
          this.spawnSmoke(new THREE.Vector3(p.x, p.y - spec.wheelRadius * 0.7, p.z), true, false);
        }
      }
    }

    // Engine damage smoke rising from hood
    if (this.car.damage.engine > 0.42 && Math.random() < this.car.damage.engine * 0.45) {
      const hoodWorld = new THREE.Vector3(0, 0.55, -1.55)
        .applyQuaternion(this.car.chassisGroup.quaternion)
        .add(this.car.chassisGroup.position);
      this.spawnSmoke(hoodWorld, false, this.car.damage.engine > 0.75);
    }

    this.audio.updateEngine(this.rpm, maxRpm, gas, slipScore, isWrecked, spec.audioPitch);
  }

  updateCamera(dt) {
    const cg = this.car.chassisGroup;
    if (!cg) return;

    const carPos = cg.position;
    const carQuat = cg.quaternion;

    // Keep shadow light centered on vehicle for crisp shadows everywhere on map
    this.sunLight.position.set(carPos.x + 32, carPos.y + 52, carPos.z + 24);
    this.sunLight.target.position.copy(carPos);
    this.sunLight.target.updateMatrixWorld();

    const targetPos = new THREE.Vector3();
    const targetLook = new THREE.Vector3();

    if (this.cameraMode === 'hood') {
      targetPos.set(0, 1.05, -0.35).applyQuaternion(carQuat).add(carPos);
      targetLook.set(0, 0.65, -8.5).applyQuaternion(carQuat).add(carPos);
      this.camera.position.copy(targetPos);
      this.camera.lookAt(targetLook);
    } else if (this.cameraMode === 'wheel') {
      // Suspension close-up camera pointing at front-left wheel & coilover spring
      targetPos.set(-2.55, 0.42, -2.15).applyQuaternion(carQuat).add(carPos);
      targetLook.set(-0.75, -0.05, -1.2).applyQuaternion(carQuat).add(carPos);
      this.camPosSmooth.lerp(targetPos, Math.min(1, dt * 12));
      this.camLookSmooth.lerp(targetLook, Math.min(1, dt * 14));
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camLookSmooth);
    } else if (this.cameraMode === 'orbit') {
      const ox = Math.sin(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      const oy = Math.sin(this.orbitPitch) * this.orbitDist + 1.0;
      const oz = Math.cos(this.orbitYaw) * Math.cos(this.orbitPitch) * this.orbitDist;
      targetPos.set(carPos.x + ox, Math.max(carPos.y + 0.4, carPos.y + oy), carPos.z + oz);
      targetLook.set(carPos.x, carPos.y + 0.55, carPos.z);
      this.camPosSmooth.lerp(targetPos, Math.min(1, dt * 10));
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(targetLook);
    } else {
      // Dynamic chase camera with speed-reactive distance & FOV
      const backDir = new THREE.Vector3(0, 0, 1).applyQuaternion(carQuat);
      backDir.y = 0;
      if (backDir.lengthSq() < 0.01) backDir.set(0, 0, 1);
      backDir.normalize();

      const speedDist = 6.2 + Math.min(2.2, this.speedKmh * 0.014);
      targetPos.copy(carPos).addScaledVector(backDir, speedDist);
      targetPos.y = carPos.y + 2.55;

      targetLook.copy(carPos).addScaledVector(backDir, -3.5);
      targetLook.y = carPos.y + 0.85;

      this.camPosSmooth.lerp(targetPos, Math.min(1, dt * 6.5));
      this.camLookSmooth.lerp(targetLook, Math.min(1, dt * 9.5));
      this.camera.position.copy(this.camPosSmooth);
      this.camera.lookAt(this.camLookSmooth);

      const targetFov = 60 + Math.min(16, this.speedKmh * 0.09);
      if (Math.abs(this.camera.fov - targetFov) > 0.1) {
        this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 5);
        this.camera.updateProjectionMatrix();
      }
    }

    // Impact camera shake
    if (this.cameraShake > 0.005) {
      this.camera.position.x += (Math.random() - 0.5) * this.cameraShake * 0.45;
      this.camera.position.y += (Math.random() - 0.5) * this.cameraShake * 0.35;
      this.cameraShake *= Math.pow(0.06, dt);
    }
  }

  pushTelemetry(force = false) {
    const now = performance.now();
    if (!force && now - this.lastTelemetryPush < 55) return;
    this.lastTelemetryPush = now;

    if (!window.AndroidBridge || typeof window.AndroidBridge.onTelemetry !== 'function') return;

    const d = this.car.damage;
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
      susp: this.car.getSuspensionCompressions().map((v) => Number(v.toFixed(2))),
      gForce: Number(this.gForce.toFixed(1)),
      isWrecked: d.engine > 0.92,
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
        this.car.spawn(
          id,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.autoGear = 1;
        this.pushTelemetry(true);
      },
      setMap: (mapId) => {
        this.audio.unlock();
        this.currentMapId = mapId;
        this.spawnInfo = this.mapBuilder.build(mapId);
        this.car.spawn(
          this.currentVehicleId,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.pushTelemetry(true);
      },
      setCamera: (mode) => {
        this.cameraMode = mode;
      },
      repairCar: () => {
        this.audio.unlock();
        this.car.repair(true);
        this.pushTelemetry(true);
      },
      resetCar: () => {
        this.audio.unlock();
        this.car.spawn(
          this.currentVehicleId,
          this.spawnInfo.spawnPos,
          this.spawnInfo.spawnYaw,
          (pt, s, spd) => this.onCarImpact(pt, s, spd)
        );
        this.autoGear = 1;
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
    const rawDt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;

    const timeScale = this.slowMo ? 0.25 : 1.0;
    const dt = rawDt * timeScale;
    this.simTime += dt;

    this.stepDrivetrain(dt);
    this.world.step(1 / 60, dt, 3);
    this.mapBuilder.update(this.simTime);
    this.car.syncVisuals();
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
