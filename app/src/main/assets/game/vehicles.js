import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { DRACOLoader } from './vendor/DRACOLoader.js';

const FERRARI_GLB_URL = './models/ferrari.glb';
const DRACO_DECODER_PATH = './vendor/draco/';

export const VEHICLE_SPECS = {
  ferrari: {
    id: 'ferrari',
    name: 'Ferrari 458 GT',
    mass: 1480,
    chassisHalfExtents: [0.95, 0.36, 2.22],
    chassisMeshOffsetY: -0.34,
    wheelRadius: 0.36,
    wheelWidth: 0.28,
    wheelPositions: [
      [-0.84, -0.02, -1.36], // FL
      [0.84, -0.02, -1.36],  // FR
      [-0.86, -0.02, 1.32],  // RL
      [0.86, -0.02, 1.32],   // RR
    ],
    suspensionStiffness: 38,
    suspensionRestLength: 0.36,
    dampingRelaxation: 2.9,
    dampingCompression: 4.2,
    maxSuspensionTravel: 0.32,
    frictionSlip: 2.65,
    rollInfluence: 0.14,
    maxEngineForce: 5600,
    maxBrakeForce: 95,
    maxSteer: 0.56,
    maxRpm: 8800,
    audioPitch: 1.28,
    awd: false,
    bodyColor: 0xd91c1c,
    accentColor: 0x16181d,
  },
  sedan: {
    id: 'sedan',
    name: 'Седан Краш-Тест',
    mass: 1560,
    chassisHalfExtents: [0.92, 0.42, 2.28],
    chassisMeshOffsetY: -0.28,
    wheelRadius: 0.37,
    wheelWidth: 0.25,
    wheelPositions: [
      [-0.82, -0.06, -1.38],
      [0.82, -0.06, -1.38],
      [-0.82, -0.06, 1.38],
      [0.82, -0.06, 1.38],
    ],
    suspensionStiffness: 29,
    suspensionRestLength: 0.44,
    dampingRelaxation: 2.3,
    dampingCompression: 3.4,
    maxSuspensionTravel: 0.42,
    frictionSlip: 2.2,
    rollInfluence: 0.22,
    maxEngineForce: 4500,
    maxBrakeForce: 82,
    maxSteer: 0.58,
    maxRpm: 6800,
    audioPitch: 0.96,
    awd: false,
    bodyColor: 0xf59e0b,
    accentColor: 0x1f2937,
  },
  offroad: {
    id: 'offroad',
    name: 'Внедорожник 4×4',
    mass: 2180,
    chassisHalfExtents: [1.02, 0.5, 2.36],
    chassisMeshOffsetY: -0.22,
    wheelRadius: 0.48,
    wheelWidth: 0.34,
    wheelPositions: [
      [-0.95, -0.14, -1.48],
      [0.95, -0.14, -1.48],
      [-0.95, -0.14, 1.48],
      [0.95, -0.14, 1.48],
    ],
    suspensionStiffness: 24,
    suspensionRestLength: 0.64,
    dampingRelaxation: 2.1,
    dampingCompression: 3.1,
    maxSuspensionTravel: 0.56,
    frictionSlip: 2.45,
    rollInfluence: 0.26,
    maxEngineForce: 6400,
    maxBrakeForce: 105,
    maxSteer: 0.54,
    maxRpm: 5800,
    audioPitch: 0.76,
    awd: true,
    bodyColor: 0x2563eb,
    accentColor: 0x111827,
  },
};

function createCrackedGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(205, 224, 240, 0.55)';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
    ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    let r = 0;
    while (r < 140) {
      r += 16 + Math.random() * 18;
      const jitter = (Math.random() - 0.5) * 0.12;
      ctx.lineTo(cx + Math.cos(ang + jitter) * r, cy + Math.sin(ang + jitter) * r);
    }
    ctx.stroke();
  }
  for (let ring = 22; ring <= 115; ring += 24) {
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(cx, cy, ring, 0, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCrashTestDecalTexture(baseHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle metallic panel seams
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 488);

  // BeamNG crash-test target bullseye emblem
  const drawTarget = (x, y, r) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, 0, Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, Math.PI, Math.PI * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  };
  drawTarget(128, 256, 44);
  drawTarget(384, 256, 44);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralWheel(radius, width, isOffroad) {
  const group = new THREE.Group();

  // Tire rubber cylinder
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1a1c20,
    roughness: 0.86,
    metalness: 0.08,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  tire.receiveShadow = true;
  group.add(tire);

  // Knobby offroad treads
  if (isOffroad) {
    const treadMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.92 });
    const treadGeo = new THREE.BoxGeometry(width * 0.92, 0.045, 0.09);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const tread = new THREE.Mesh(treadGeo, treadMat);
      tread.position.set(0, Math.cos(a) * radius, Math.sin(a) * radius);
      tread.rotation.x = a;
      group.add(tread);
    }
  }

  // Alloy rim
  const rimGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.015, 16);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: isOffroad ? 0x374151 : 0xd1d5db,
    roughness: 0.25,
    metalness: 0.85,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  group.add(rim);

  // 5 Rim spokes
  const spokeMat = new THREE.MeshStandardMaterial({
    color: isOffroad ? 0x1f2937 : 0x9ca3af,
    roughness: 0.3,
    metalness: 0.8,
  });
  const spokeGeo = new THREE.BoxGeometry(width + 0.025, radius * 1.15, 0.055);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(spokeGeo, spokeMat);
    s.rotation.x = (i / 5) * Math.PI;
    group.add(s);
  }

  // Red brake caliper / center hub
  const hubGeo = new THREE.CylinderGeometry(radius * 0.18, radius * 0.18, width + 0.035, 12);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.6 });
  group.add(new THREE.Mesh(hubGeo, hubMat));

  return group;
}

export class DeformableVehicle {
  constructor(scene, world, wheelMaterial, chassisMaterial, onStatusChange) {
    this.scene = scene;
    this.world = world;
    this.wheelMaterial = wheelMaterial;
    this.chassisMaterial = chassisMaterial;
    this.onStatusChange = onStatusChange;

    this.spec = VEHICLE_SPECS.ferrari;
    this.chassisBody = null;
    this.vehicle = null;
    this.chassisGroup = null;
    this.visualRoot = null;
    this.wheelGroups = [];
    this.strutMeshes = [];
    this.deformableMeshes = []; // { mesh, origPos, zone, maxDeform }
    this.detachableParts = [];   // { mesh, zone, threshold, detached, origParent, origPos, origQuat, size, mass }
    this.detachedDebris = [];    // { mesh, body }
    this.brakeLights = [];
    this.reverseLights = [];
    this.windshieldMesh = null;
    this.intactGlassMat = null;
    this.crackedGlassMat = null;

    this.cachedFerrariScene = null;
    this.gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
    this.gltfLoader.setDRACOLoader(dracoLoader);

    this.crackedTexture = createCrackedGlassTexture();

    this.stiffnessScale = 1.0;
    this.heightOffset = 0.0;

    this.resetDamageState();
  }

  resetDamageState() {
    this.damage = {
      front: 0,
      rear: 0,
      left: 0,
      right: 0,
      roof: 0,
      engine: 0,
      total: 0,
    };
    this.wheelCamberDamage = [0, 0, 0, 0];
    this.wheelBentSteer = 0;
    this.lastImpactTime = 0;
  }

  clearDebris() {
    for (const d of this.detachedDebris) {
      this.scene.remove(d.mesh);
      this.world.removeBody(d.body);
    }
    this.detachedDebris = [];
  }

  disposeCurrent() {
    this.clearDebris();
    if (this.vehicle) {
      this.vehicle.removeFromWorld(this.world);
      this.vehicle = null;
    }
    if (this.chassisBody) {
      this.world.removeBody(this.chassisBody);
      this.chassisBody = null;
    }
    if (this.chassisGroup) {
      this.scene.remove(this.chassisGroup);
      this.chassisGroup = null;
    }
    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];
    this.strutMeshes = [];
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.windshieldMesh = null;
  }

  spawn(vehicleId, spawnPos, spawnYaw = 0, onCollideCallback) {
    this.disposeCurrent();
    this.spec = VEHICLE_SPECS[vehicleId] || VEHICLE_SPECS.ferrari;
    this.onCollideCallback = onCollideCallback;
    this.resetDamageState();

    // 1. Cannon-es Chassis RigidBody
    const [hx, hy, hz] = this.spec.chassisHalfExtents;
    this.chassisBody = new CANNON.Body({
      mass: this.spec.mass,
      material: this.chassisMaterial,
      angularDamping: 0.35,
      linearDamping: 0.05,
    });
    // Lower chassis box + upper cabin box for realistic roll center & roof crashes
    this.chassisBody.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(0, 0, 0));
    this.chassisBody.addShape(
      new CANNON.Box(new CANNON.Vec3(hx * 0.78, hy * 0.85, hz * 0.44)),
      new CANNON.Vec3(0, hy * 1.45, 0.12)
    );
    this.chassisBody.position.set(spawnPos.x, spawnPos.y + 0.5, spawnPos.z);
    this.chassisBody.quaternion.setFromEuler(0, spawnYaw, 0);

    // 2. Cannon-es RaycastVehicle with real 4-wheel suspension
    this.vehicle = new CANNON.RaycastVehicle({
      chassisBody: this.chassisBody,
      indexRightAxis: 0,
      indexUpAxis: 1,
      indexForwardAxis: 2,
    });

    const wheelOptions = {
      radius: this.spec.wheelRadius,
      directionLocal: new CANNON.Vec3(0, -1, 0),
      suspensionStiffness: this.spec.suspensionStiffness * this.stiffnessScale,
      suspensionRestLength: this.spec.suspensionRestLength + this.heightOffset,
      frictionSlip: this.spec.frictionSlip,
      dampingRelaxation: this.spec.dampingRelaxation,
      dampingCompression: this.spec.dampingCompression,
      maxSuspensionForce: 140000,
      rollInfluence: this.spec.rollInfluence,
      axleLocal: new CANNON.Vec3(-1, 0, 0),
      chassisConnectionPointLocal: new CANNON.Vec3(),
      maxSuspensionTravel: this.spec.maxSuspensionTravel + Math.max(0, this.heightOffset),
      customSlidingRotationalSpeed: -30,
      useCustomSlidingRotationalSpeed: true,
    };

    for (const [wx, wy, wz] of this.spec.wheelPositions) {
      this.vehicle.addWheel({
        ...wheelOptions,
        directionLocal: new CANNON.Vec3(0, -1, 0),
        axleLocal: new CANNON.Vec3(-1, 0, 0),
        chassisConnectionPointLocal: new CANNON.Vec3(wx, wy, wz),
      });
    }
    this.vehicle.addToWorld(this.world);

    // Collision listener for real-time BeamNG deformation
    this.chassisBody.addEventListener('collide', (event) => {
      this.handleCollision(event);
    });

    // 3. Visual Three.js Chassis Group + Visible Suspension Struts
    this.chassisGroup = new THREE.Group();
    this.scene.add(this.chassisGroup);

    this.buildSuspensionStruts();

    if (vehicleId === 'ferrari') {
      // Build immediate fallback GT body, then swap in real ferrari.glb from Three.js repo!
      this.buildProceduralCar('ferrari');
      this.loadAndAttachFerrariGLB();
    } else {
      this.buildProceduralCar(vehicleId);
      if (this.onStatusChange) this.onStatusChange('ready');
    }
  }

  buildSuspensionStruts() {
    // Visible metallic coilover springs inside wheel arches linking chassis to wheels
    const springMat = new THREE.MeshStandardMaterial({
      color: this.spec.id === 'offroad' ? 0xef4444 : 0xf59e0b,
      roughness: 0.35,
      metalness: 0.75,
    });
    const armMat = new THREE.MeshStandardMaterial({
      color: 0x374151,
      roughness: 0.5,
      metalness: 0.8,
    });

    this.strutMeshes = [];
    for (let i = 0; i < 4; i++) {
      const strutGroup = new THREE.Group();
      const coilGeo = new THREE.CylinderGeometry(0.065, 0.065, 1.0, 10);
      const coil = new THREE.Mesh(coilGeo, springMat);
      strutGroup.add(coil);

      const damperGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.05, 8);
      const damper = new THREE.Mesh(damperGeo, armMat);
      strutGroup.add(damper);

      this.scene.add(strutGroup);
      this.strutMeshes.push(strutGroup);
    }
  }

  registerDeformable(mesh, zone, maxDeform = 0.42) {
    if (!mesh.geometry || !mesh.geometry.attributes.position) return;
    // Clone geometry so repairing or switching cars never corrupts shared geometries
    mesh.geometry = mesh.geometry.clone();
    const origPos = new Float32Array(mesh.geometry.attributes.position.array);
    this.deformableMeshes.push({ mesh, origPos, zone, maxDeform });
  }

  buildProceduralCar(style) {
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];

    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    const root = new THREE.Group();
    root.position.y = this.spec.chassisMeshOffsetY;
    this.visualRoot = root;
    this.chassisGroup.add(root);

    const isOffroad = style === 'offroad';
    const isSedan = style === 'sedan';
    const isGT = style === 'ferrari';

    const paintMat = new THREE.MeshPhysicalMaterial({
      color: this.spec.bodyColor,
      map: isSedan ? createCrashTestDecalTexture('#e68a00') : null,
      metalness: isGT ? 0.45 : 0.28,
      roughness: isGT ? 0.22 : 0.3,
      clearcoat: 0.72,
      clearcoatRoughness: 0.14,
      envMapIntensity: 0.75,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: this.spec.accentColor,
      roughness: 0.55,
      metalness: 0.35,
      envMapIntensity: 0.6,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xb8c0cc,
      roughness: 0.22,
      metalness: 0.85,
      envMapIntensity: 0.85,
    });
    // Crisp dark tinted automotive glass (no transmission pass that creates a milky white film!)
    this.intactGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.85,
      roughness: 0.1,
      transparent: true,
      opacity: 0.76,
      envMapIntensity: 0.7,
    });
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    // Helper for high-subdivision deformable panels
    const addPanel = (w, h, d, sx, sy, sz, x, y, z, mat, zone, rx = 0, detachable = false) => {
      const geo = new THREE.BoxGeometry(w, h, d, sx, sy, sz);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.x = rx;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      this.registerDeformable(mesh, zone, isGT ? 0.35 : 0.48);
      if (detachable) {
        this.detachableParts.push({
          mesh,
          zone,
          threshold: zone === 'front' ? 0.48 : 0.54,
          detached: false,
          origParent: root,
          origPos: mesh.position.clone(),
          origQuat: mesh.quaternion.clone(),
          size: [w, h, d],
          mass: 22,
        });
      }
      return mesh;
    };

    const bodyW = isOffroad ? 2.0 : 1.88;
    const bodyH = isOffroad ? 0.72 : (isGT ? 0.52 : 0.62);
    const bodyL = isOffroad ? 4.4 : 4.25;

    // Main lower unibody tub (high vertex density for realistic crumpling!)
    addPanel(bodyW, bodyH, bodyL * 0.58, 8, 5, 10, 0, bodyH * 0.55, 0.1, paintMat, 'side');

    // Front hood / engine bay (heavily subdivided for BeamNG accordion crumple)
    const hoodY = isOffroad ? 0.96 : (isGT ? 0.62 : 0.78);
    const hoodL = isGT ? 1.45 : 1.38;
    addPanel(bodyW * 0.96, 0.24, hoodL, 8, 3, 10, 0, hoodY, -1.42, paintMat, 'front', isGT ? 0.14 : 0.05, true);

    // Front fenders left & right
    addPanel(0.32, bodyH * 0.9, 1.45, 3, 4, 8, -bodyW * 0.43, bodyH * 0.52, -1.4, paintMat, 'left');
    addPanel(0.32, bodyH * 0.9, 1.45, 3, 4, 8, bodyW * 0.43, bodyH * 0.52, -1.4, paintMat, 'right');

    // Rear trunk / bed
    if (isOffroad) {
      // Pickup truck bed rails & tailgate
      addPanel(0.2, 0.62, 1.55, 2, 4, 8, -bodyW * 0.44, 0.92, 1.45, paintMat, 'left');
      addPanel(0.2, 0.62, 1.55, 2, 4, 8, bodyW * 0.44, 0.92, 1.45, paintMat, 'right');
      addPanel(bodyW * 0.92, 0.56, 0.16, 6, 4, 2, 0, 0.88, 2.2, paintMat, 'rear', 0, true);
    } else {
      addPanel(bodyW * 0.96, bodyH * 0.88, 1.15, 8, 4, 8, 0, bodyH * 0.56, 1.62, paintMat, 'rear');
    }

    // Cabin roof & pillars
    const cabinW = bodyW * 0.84;
    const cabinH = isOffroad ? 0.72 : (isGT ? 0.46 : 0.58);
    const cabinL = isOffroad ? 1.65 : (isGT ? 1.55 : 1.95);
    const cabinZ = isOffroad ? -0.05 : 0.18;
    const cabinY = bodyH + cabinH * 0.52;
    addPanel(cabinW, cabinH, cabinL, 6, 4, 8, 0, cabinY, cabinZ, paintMat, 'roof');

    // Windshield glass
    const wsGeo = new THREE.BoxGeometry(cabinW * 0.92, cabinH * 0.88, 0.08, 4, 4, 1);
    this.windshieldMesh = new THREE.Mesh(wsGeo, this.intactGlassMat);
    this.windshieldMesh.position.set(0, cabinY - 0.02, cabinZ - cabinL * 0.51);
    this.windshieldMesh.rotation.x = isOffroad ? -0.34 : (isGT ? -0.82 : -0.52);
    root.add(this.windshieldMesh);

    // Side & rear windows
    const sideGlassGeo = new THREE.BoxGeometry(cabinW + 0.04, cabinH * 0.66, cabinL * 0.76);
    const sideGlass = new THREE.Mesh(sideGlassGeo, this.intactGlassMat);
    sideGlass.position.set(0, cabinY + 0.02, cabinZ);
    root.add(sideGlass);

    // Detachable Front Bumper / Bullbar
    const fBumperZ = isOffroad ? -2.3 : -2.22;
    addPanel(bodyW * 1.02, isOffroad ? 0.34 : 0.3, 0.28, 8, 2, 2, 0, 0.28, fBumperZ, trimMat, 'front', 0, true);

    // Detachable Rear Bumper
    addPanel(bodyW * 1.02, 0.3, 0.26, 8, 2, 2, 0, 0.3, 2.26, trimMat, 'rear', 0, true);

    // Radiator grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.56, 0.24, 0.12), trimMat);
    grille.position.set(0, 0.52, -2.18);
    root.add(grille);

    // Offroad rollbar + roof LED light bar
    if (isOffroad) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.86, 0.12, 0.14), chromeMat);
      bar.position.set(0, cabinY + cabinH * 0.56, cabinZ - cabinL * 0.38);
      root.add(bar);
    }

    // Headlights (warm xenon glow)
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff3c4,
      emissiveIntensity: 1.6,
      roughness: 0.1,
    });
    for (const sx of [-0.66, 0.66]) {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.12), headMat);
      hl.position.set(sx, isOffroad ? 0.72 : 0.54, -2.17);
      root.add(hl);
    }

    // Dynamic Brake Lights & Reverse Lights
    this.addTailLights(root, isOffroad ? 0.78 : 0.58, 2.21, 0.68);

    // 4 Procedural Wheels
    for (let i = 0; i < 4; i++) {
      const wg = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, isOffroad);
      this.scene.add(wg);
      this.wheelGroups.push(wg);
    }
  }

  addTailLights(parent, yPos, zPos, xOffset) {
    for (const sx of [-xOffset, xOffset]) {
      const brakeMat = new THREE.MeshStandardMaterial({
        color: 0x7f1d1d,
        emissive: 0xff1111,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      const bl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.1), brakeMat);
      bl.position.set(sx, yPos, zPos);
      parent.add(bl);
      this.brakeLights.push(brakeMat);

      const revMat = new THREE.MeshStandardMaterial({
        color: 0xd1d5db,
        emissive: 0xffffff,
        emissiveIntensity: 0.0,
        roughness: 0.2,
      });
      const rl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.11), revMat);
      rl.position.set(sx * 0.62, yPos, zPos + 0.01);
      parent.add(rl);
      this.reverseLights.push(revMat);
    }
  }

  loadAndAttachFerrariGLB() {
    if (this.cachedFerrariScene) {
      this.applyFerrariScene(this.cachedFerrariScene.clone(true));
      if (this.onStatusChange) this.onStatusChange('ready');
      return;
    }

    if (this.onStatusChange) this.onStatusChange('loading_model');

    this.gltfLoader.load(
      FERRARI_GLB_URL,
      (gltf) => {
        this.cachedFerrariScene = gltf.scene;
        // Only apply if user is still driving the Ferrari
        if (this.spec.id === 'ferrari') {
          this.applyFerrariScene(gltf.scene.clone(true));
        }
        if (this.onStatusChange) this.onStatusChange('ready');
      },
      undefined,
      () => {
        // Fallback procedural GT stays active seamlessly if offline
        if (this.onStatusChange) this.onStatusChange('ready');
      }
    );
  }

  applyFerrariScene(ferrariRoot) {
    if (!this.chassisGroup) return;
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    // Realistic Rosso Corsa metallic clearcoat & dark tinted glass (zero white shell/film!)
    const bodyPaintMat = new THREE.MeshPhysicalMaterial({
      color: 0xc81018,
      metalness: 0.52,
      roughness: 0.24,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12,
      envMapIntensity: 0.8,
    });
    const detailsMat = new THREE.MeshStandardMaterial({
      color: 0xb0b8c4,
      metalness: 0.82,
      roughness: 0.28,
      envMapIntensity: 0.75,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      metalness: 0.3,
      roughness: 0.58,
      envMapIntensity: 0.5,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0a101c,
      metalness: 0.88,
      roughness: 0.08,
      transparent: true,
      opacity: 0.72,
      envMapIntensity: 0.7,
    });
    this.intactGlassMat = glassMat;
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    const wheelNames = ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr'];
    const extractedWheels = [];

    ferrariRoot.updateMatrixWorld(true);

    for (const wName of wheelNames) {
      const wheelNode = ferrariRoot.getObjectByName(wName);
      if (wheelNode) {
        wheelNode.parent?.remove(wheelNode);
        const wrapper = new THREE.Group();
        const box = new THREE.Box3().setFromObject(wheelNode);
        const center = box.getCenter(new THREE.Vector3());
        wheelNode.position.sub(center);
        wheelNode.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material && child.material.envMapIntensity !== undefined) {
              child.material.envMapIntensity = 0.7;
            }
          }
        });
        wrapper.add(wheelNode);
        this.scene.add(wrapper);
        extractedWheels.push(wrapper);
      } else {
        const fallbackW = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, false);
        this.scene.add(fallbackW);
        extractedWheels.push(fallbackW);
      }
    }
    this.wheelGroups = extractedWheels;

    // Position the Ferrari chassis nicely relative to cannon-es chassis center
    ferrariRoot.position.set(0, -0.44, 0);
    ferrariRoot.traverse((child) => {
      if (!child.isMesh) return;

      const matName = (child.material?.name || '').toLowerCase();
      const meshName = (child.name || '').toLowerCase();

      // Hide any baked ground/shadow/ao helper plane inside GLB that could look like a white film around car
      if (meshName.includes('shadow') || matName.includes('shadow') || meshName.includes('plane')) {
        child.visible = false;
        return;
      }

      child.castShadow = true;
      child.receiveShadow = true;

      if (matName.includes('body') || meshName.includes('body')) {
        child.material = bodyPaintMat;
      } else if (matName.includes('taillight')) {
        child.material = new THREE.MeshStandardMaterial({
          color: 0x991111,
          emissive: 0x550000,
          metalness: 0.4,
          roughness: 0.18,
        });
      } else if (matName.includes('projector')) {
        child.material = new THREE.MeshStandardMaterial({
          color: 0xdbeafe,
          metalness: 0.6,
          roughness: 0.1,
          transparent: true,
          opacity: 0.35,
        });
      } else if (matName.includes('glass') || meshName.includes('glass')) {
        child.material = glassMat;
        if (!this.windshieldMesh) this.windshieldMesh = child;
      } else if (matName.includes('carbon') || matName.includes('trim') || matName.includes('carpet') || matName.includes('interior_dark')) {
        child.material = darkTrimMat;
      } else if (matName.includes('rim') || matName.includes('chrome') || matName.includes('metal')) {
        child.material = detailsMat;
      } else if (child.material && child.material.envMapIntensity !== undefined) {
        child.material.envMapIntensity = 0.6;
      }

      // Make every Ferrari body mesh deformable in real time!
      this.registerDeformable(child, 'body', 0.42);
    });

    // Attach dynamic emissive brake & reverse tail lamps at the Ferrari's rear
    this.addTailLights(ferrariRoot, 0.72, 2.18, 0.64);

    this.visualRoot = ferrariRoot;
    this.chassisGroup.add(ferrariRoot);
  }

  setSuspensionTuning(stiffnessScale, heightOffset) {
    this.stiffnessScale = stiffnessScale;
    this.heightOffset = heightOffset;
    if (!this.vehicle) return;
    for (const wi of this.vehicle.wheelInfos) {
      wi.suspensionStiffness = this.spec.suspensionStiffness * stiffnessScale;
      wi.suspensionRestLength = this.spec.suspensionRestLength + heightOffset;
      wi.maxSuspensionTravel = this.spec.maxSuspensionTravel + Math.max(0, heightOffset);
    }
  }

  setLights(braking, reversing) {
    for (const m of this.brakeLights) {
      m.emissiveIntensity = braking ? 3.2 : 0.35;
    }
    for (const m of this.reverseLights) {
      m.emissiveIntensity = reversing ? 2.6 : 0.0;
    }
  }

  handleCollision(event) {
    const now = performance.now();
    if (now - this.lastImpactTime < 55) return;

    const contact = event.contact;
    const impactSpeed = Math.abs(contact.getImpactVelocityAlongNormal());
    if (impactSpeed < 3.6) return;

    this.lastImpactTime = now;

    // World contact point on chassis
    const worldPt = new THREE.Vector3();
    if (contact.bi === this.chassisBody) {
      worldPt.set(
        this.chassisBody.position.x + contact.ri.x,
        this.chassisBody.position.y + contact.ri.y,
        this.chassisBody.position.z + contact.ri.z
      );
    } else {
      worldPt.set(
        this.chassisBody.position.x + contact.rj.x,
        this.chassisBody.position.y + contact.rj.y,
        this.chassisBody.position.z + contact.rj.z
      );
    }

    const strength = Math.min(1.0, (impactSpeed - 3.0) / 24.0);
    this.deformAtWorldPoint(worldPt, strength);

    if (this.onCollideCallback) {
      this.onCollideCallback(worldPt, strength, impactSpeed);
    }
  }

  deformAtWorldPoint(worldPoint, strength) {
    if (!this.chassisGroup) return;
    this.chassisGroup.updateMatrixWorld(true);

    // Convert impact point to chassis local space
    const localImpact = this.chassisGroup.worldToLocal(worldPoint.clone());

    // Classify damaged zone
    const addDmg = strength * 0.42;
    if (localImpact.z < -0.95) {
      this.damage.front = Math.min(1, this.damage.front + addDmg * 1.15);
      this.damage.engine = Math.min(1, this.damage.engine + addDmg * 0.95);
    } else if (localImpact.z > 0.95) {
      this.damage.rear = Math.min(1, this.damage.rear + addDmg * 1.1);
    } else if (localImpact.x < -0.45) {
      this.damage.left = Math.min(1, this.damage.left + addDmg);
    } else if (localImpact.x > 0.45) {
      this.damage.right = Math.min(1, this.damage.right + addDmg);
    }
    if (localImpact.y > 0.55) {
      this.damage.roof = Math.min(1, this.damage.roof + addDmg * 1.1);
    }

    this.damage.total = Math.min(
      1,
      (this.damage.front * 0.32 +
        this.damage.rear * 0.2 +
        this.damage.left * 0.18 +
        this.damage.right * 0.18 +
        this.damage.roof * 0.12)
    );

    // Wheel & suspension bend when impact hits near a wheel corner
    for (let i = 0; i < 4; i++) {
      const [wx, wy, wz] = this.spec.wheelPositions[i];
      const distW = Math.hypot(localImpact.x - wx, localImpact.z - wz);
      if (distW < 1.15 && strength > 0.25) {
        const sign = wx < 0 ? 1 : -1;
        this.wheelCamberDamage[i] = Math.max(
          -0.42,
          Math.min(0.42, this.wheelCamberDamage[i] + sign * strength * 0.22)
        );
        if (i < 2) {
          this.wheelBentSteer = Math.max(-0.16, Math.min(0.16, this.wheelBentSteer + sign * strength * 0.06));
        }
        // Soften damaged suspension spring
        if (this.vehicle && this.vehicle.wheelInfos[i]) {
          this.vehicle.wheelInfos[i].suspensionStiffness = Math.max(
            10,
            this.vehicle.wheelInfos[i].suspensionStiffness * (1 - strength * 0.18)
          );
        }
      }
    }

    // Crack windshield when front/roof hit hard
    if (this.windshieldMesh && (this.damage.front > 0.35 || this.damage.roof > 0.28)) {
      this.windshieldMesh.material = this.crackedGlassMat;
    }

    // Deform 3D mesh vertices permanently in local mesh space!
    const radius = 0.72 + strength * 0.75;
    const maxPush = 0.14 + strength * 0.42;
    const tmpVert = new THREE.Vector3();
    const inward = new THREE.Vector3();

    for (const entry of this.deformableMeshes) {
      const mesh = entry.mesh;
      if (!mesh.visible || !mesh.parent) continue;

      const meshImpact = mesh.worldToLocal(worldPoint.clone());
      const posAttr = mesh.geometry.attributes.position;
      const arr = posAttr.array;
      const orig = entry.origPos;
      let modified = false;

      for (let i = 0; i < posAttr.count; i++) {
        const ix = i * 3;
        tmpVert.set(arr[ix], arr[ix + 1], arr[ix + 2]);
        const d = tmpVert.distanceTo(meshImpact);
        if (d < radius) {
          const falloff = Math.pow(1 - d / radius, 2);
          // Push vertex inward toward car center + organic metal crinkle
          inward.set(-tmpVert.x * 0.65, -tmpVert.y * 0.35 + 0.08, -tmpVert.z * 0.75);
          if (inward.lengthSq() < 0.001) inward.set(0, 0.3, 0.5);
          inward.normalize();

          const crinkle =
            Math.sin(orig[ix] * 14.3 + orig[ix + 2] * 9.7) * 0.22 +
            Math.cos(orig[ix + 1] * 17.1) * 0.14;
          const push = falloff * maxPush * (1 + crinkle);

          let nx = arr[ix] + inward.x * push;
          let ny = arr[ix + 1] + inward.y * push;
          let nz = arr[ix + 2] + inward.z * push;

          // Clamp maximum total vertex displacement so mesh never explodes inside-out
          const dx = nx - orig[ix];
          const dy = ny - orig[ix + 1];
          const dz = nz - orig[ix + 2];
          const disp = Math.hypot(dx, dy, dz);
          if (disp > entry.maxDeform) {
            const scale = entry.maxDeform / disp;
            nx = orig[ix] + dx * scale;
            ny = orig[ix + 1] + dy * scale;
            nz = orig[ix + 2] + dz * scale;
          }

          arr[ix] = nx;
          arr[ix + 1] = ny;
          arr[ix + 2] = nz;
          modified = true;
        }
      }

      if (modified) {
        posAttr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
      }
    }

    // Detach bumpers / hood into flying Cannon rigid-body debris on severe impacts!
    for (const part of this.detachableParts) {
      if (part.detached) continue;
      const zoneDmg = this.damage[part.zone] || 0;
      if (zoneDmg >= part.threshold && strength > 0.32) {
        this.detachPart(part, strength);
      }
    }
  }

  detachPart(part, strength) {
    part.detached = true;
    const mesh = part.mesh;

    const worldPos = new THREE.Vector3();
    const worldQuat = new THREE.Quaternion();
    mesh.getWorldPosition(worldPos);
    mesh.getWorldQuaternion(worldQuat);

    part.origParent.remove(mesh);
    this.scene.add(mesh);
    mesh.position.copy(worldPos);
    mesh.quaternion.copy(worldQuat);

    const [w, h, d] = part.size;
    const body = new CANNON.Body({
      mass: part.mass,
      material: this.chassisMaterial,
      linearDamping: 0.2,
      angularDamping: 0.25,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    body.position.set(worldPos.x, worldPos.y, worldPos.z);
    body.quaternion.set(worldQuat.x, worldQuat.y, worldQuat.z, worldQuat.w);

    // Eject with chassis velocity + upward/outward scatter impulse
    body.velocity.set(
      this.chassisBody.velocity.x * 0.7 + (Math.random() - 0.5) * 6 * strength,
      Math.abs(this.chassisBody.velocity.y) + 2.8 + strength * 4.5,
      this.chassisBody.velocity.z * 0.7 + (Math.random() - 0.5) * 6 * strength
    );
    body.angularVelocity.set(
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8,
      (Math.random() - 0.5) * 8
    );

    this.world.addBody(body);
    this.detachedDebris.push({ mesh, body });
  }

  repair(keepPosition = true) {
    // Restore every deformed mesh vertex back to factory geometry!
    for (const entry of this.deformableMeshes) {
      const posAttr = entry.mesh.geometry.attributes.position;
      posAttr.array.set(entry.origPos);
      posAttr.needsUpdate = true;
      entry.mesh.geometry.computeVertexNormals();
    }

    // Reattach any detached bumpers / hood
    for (const part of this.detachableParts) {
      if (part.detached) {
        this.scene.remove(part.mesh);
        part.origParent.add(part.mesh);
        part.mesh.position.copy(part.origPos);
        part.mesh.quaternion.copy(part.origQuat);
        part.detached = false;
      }
    }
    for (const d of this.detachedDebris) {
      this.world.removeBody(d.body);
    }
    this.detachedDebris = [];

    if (this.windshieldMesh && this.intactGlassMat) {
      this.windshieldMesh.material = this.intactGlassMat;
    }

    this.resetDamageState();
    this.setSuspensionTuning(this.stiffnessScale, this.heightOffset);

    if (keepPosition && this.chassisBody) {
      // Lift slightly upright so flipped/crushed car recovers cleanly
      const e = new THREE.Euler().setFromQuaternion(
        new THREE.Quaternion(
          this.chassisBody.quaternion.x,
          this.chassisBody.quaternion.y,
          this.chassisBody.quaternion.z,
          this.chassisBody.quaternion.w
        ),
        'YXZ'
      );
      this.chassisBody.position.y += 1.0;
      this.chassisBody.quaternion.setFromEuler(0, e.y, 0);
      this.chassisBody.velocity.set(0, 0, 0);
      this.chassisBody.angularVelocity.set(0, 0, 0);
    }
  }

  syncVisuals() {
    if (!this.chassisBody || !this.chassisGroup || !this.vehicle) return;

    this.chassisGroup.position.copy(this.chassisBody.position);
    this.chassisGroup.quaternion.copy(this.chassisBody.quaternion);

    const chassisPos = this.chassisGroup.position;
    const chassisQuat = this.chassisGroup.quaternion;
    const wheelQuat = new THREE.Quaternion();
    const camberQuat = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const t = this.vehicle.wheelInfos[i].worldTransform;
      const wg = this.wheelGroups[i];
      if (wg) {
        wg.position.set(t.position.x, t.position.y, t.position.z);
        wheelQuat.set(t.quaternion.x, t.quaternion.y, t.quaternion.z, t.quaternion.w);
        if (Math.abs(this.wheelCamberDamage[i]) > 0.005) {
          camberQuat.setFromAxisAngle(zAxis, this.wheelCamberDamage[i]);
          wheelQuat.multiply(camberQuat);
        }
        wg.quaternion.copy(wheelQuat);
      }

      // Sync visible suspension coilover strut between chassis mount and wheel hub
      const strut = this.strutMeshes[i];
      if (strut) {
        const [wx, wy, wz] = this.spec.wheelPositions[i];
        const mountWorld = new THREE.Vector3(wx * 0.85, wy + 0.16, wz)
          .applyQuaternion(chassisQuat)
          .add(chassisPos);
        const hubWorld = new THREE.Vector3(t.position.x, t.position.y, t.position.z);
        const mid = mountWorld.clone().add(hubWorld).multiplyScalar(0.5);
        const len = Math.max(0.18, mountWorld.distanceTo(hubWorld));
        strut.position.copy(mid);
        strut.scale.set(1, len, 1);
        strut.lookAt(hubWorld);
        strut.rotateX(Math.PI / 2);
      }
    }

    // Sync detached debris meshes
    for (const d of this.detachedDebris) {
      d.mesh.position.copy(d.body.position);
      d.mesh.quaternion.copy(d.body.quaternion);
    }
  }

  getSuspensionCompressions() {
    if (!this.vehicle) return [0, 0, 0, 0];
    return this.vehicle.wheelInfos.map((wi) => {
      const rest = wi.suspensionRestLength || 0.4;
      const cur = wi.suspensionLength ?? rest;
      return Math.max(0, Math.min(1, 1 - cur / rest));
    });
  }
}
