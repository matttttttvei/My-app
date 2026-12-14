import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { DRACOLoader } from './vendor/DRACOLoader.js';

const FERRARI_GLB_URL = './models/ferrari.glb';
const DRIFT_CHASSIS_URL = './models/drift_chassis.glb';
const DRIFT_WHEEL_URL = './models/drift_wheel.glb';
const TRUCK_GLB_URL = './models/milk_truck.glb';
const DRACO_DECODER_PATH = './vendor/draco/';

export const VEHICLE_SPECS = {
  modular: {
    id: 'modular',
    name: 'Спорт-Седан V8 (Детальный)',
    mass: 3200,
    chassisHalfExtents: [0.96, 0.4, 2.28],
    chassisMeshOffsetY: -0.32,
    wheelRadius: 0.37,
    wheelWidth: 0.28,
    wheelPositions: [
      [-0.87, -0.04, -1.4],  // FL
      [0.87, -0.04, -1.4],   // FR
      [-0.87, -0.04, 1.38],  // RL
      [0.87, -0.04, 1.38],   // RR
    ],
    suspensionStiffness: 74,
    suspensionRestLength: 0.40,
    dampingRelaxation: 7.8,
    dampingCompression: 9.2,
    maxSuspensionTravel: 0.34,
    frictionSlip: 6.4,
    rollInfluence: 0.06,
    maxEngineForce: 15200,
    maxBrakeForce: 152,
    maxSteer: 0.56,
    maxRpm: 7600,
    audioPitch: 1.05,
    awd: false,
    bodyColor: 0x1644b8,
    accentColor: 0x131720,
  },
  ferrari: {
    id: 'ferrari',
    name: 'Ferrari 458 GT (3D)',
    mass: 2950,
    chassisHalfExtents: [0.96, 0.36, 2.22],
    chassisMeshOffsetY: -0.34,
    wheelRadius: 0.36,
    wheelWidth: 0.29,
    wheelPositions: [
      [-0.84, -0.02, -1.16],
      [0.84, -0.02, -1.16],
      [-0.84, -0.02, 1.48],
      [0.84, -0.02, 1.48],
    ],
    suspensionStiffness: 82,
    suspensionRestLength: 0.35,
    dampingRelaxation: 8.2,
    dampingCompression: 9.8,
    maxSuspensionTravel: 0.30,
    frictionSlip: 7.2,
    rollInfluence: 0.05,
    maxEngineForce: 17500,
    maxBrakeForce: 168,
    maxSteer: 0.56,
    maxRpm: 8800,
    audioPitch: 1.28,
    awd: false,
    bodyColor: 0xc81018,
    accentColor: 0x14171d,
  },
  drift: {
    id: 'drift',
    name: 'Дрифт-Купе GT (3D)',
    mass: 3050,
    chassisHalfExtents: [0.96, 0.38, 2.26],
    chassisMeshOffsetY: -0.30,
    wheelRadius: 0.36,
    wheelWidth: 0.28,
    wheelPositions: [
      [-0.86, -0.04, -1.36],
      [0.86, -0.04, -1.36],
      [-0.86, -0.04, 1.34],
      [0.86, -0.04, 1.34],
    ],
    suspensionStiffness: 78,
    suspensionRestLength: 0.36,
    dampingRelaxation: 8.0,
    dampingCompression: 9.5,
    maxSuspensionTravel: 0.30,
    frictionSlip: 6.6,
    rollInfluence: 0.05,
    maxEngineForce: 16200,
    maxBrakeForce: 158,
    maxSteer: 0.58,
    maxRpm: 8200,
    audioPitch: 1.18,
    awd: false,
    bodyColor: 0x0284c7,
    accentColor: 0x0f172a,
  },
  truck: {
    id: 'truck',
    name: 'Грузовик-Фургон 4.6Т (3D)',
    mass: 4600,
    chassisHalfExtents: [1.12, 0.86, 2.08],
    chassisMeshOffsetY: -0.25,
    wheelRadius: 0.43,
    wheelWidth: 0.32,
    wheelPositions: [
      [-0.91, -0.22, -1.23],
      [0.91, -0.22, -1.23],
      [-0.91, -0.22, 1.17],
      [0.91, -0.22, 1.17],
    ],
    suspensionStiffness: 68,
    suspensionRestLength: 0.50,
    dampingRelaxation: 8.6,
    dampingCompression: 10.5,
    maxSuspensionTravel: 0.40,
    frictionSlip: 6.2,
    rollInfluence: 0.09,
    maxEngineForce: 20500,
    maxBrakeForce: 176,
    maxSteer: 0.52,
    maxRpm: 5200,
    audioPitch: 0.68,
    awd: true,
    bodyColor: 0xe2e8f0,
    accentColor: 0x1e3a8a,
  },
  sedan: {
    id: 'sedan',
    name: 'Седан Краш-Тест',
    mass: 3350,
    chassisHalfExtents: [0.94, 0.42, 2.28],
    chassisMeshOffsetY: -0.30,
    wheelRadius: 0.37,
    wheelWidth: 0.26,
    wheelPositions: [
      [-0.85, -0.05, -1.38],
      [0.85, -0.05, -1.38],
      [-0.85, -0.05, 1.38],
      [0.85, -0.05, 1.38],
    ],
    suspensionStiffness: 68,
    suspensionRestLength: 0.42,
    dampingRelaxation: 7.4,
    dampingCompression: 8.8,
    maxSuspensionTravel: 0.38,
    frictionSlip: 6.1,
    rollInfluence: 0.07,
    maxEngineForce: 14600,
    maxBrakeForce: 148,
    maxSteer: 0.56,
    maxRpm: 6800,
    audioPitch: 0.96,
    awd: false,
    bodyColor: 0xd97706,
    accentColor: 0x161b24,
  },
  offroad: {
    id: 'offroad',
    name: 'Внедорожник 4×4',
    mass: 4100,
    chassisHalfExtents: [1.04, 0.5, 2.36],
    chassisMeshOffsetY: -0.22,
    wheelRadius: 0.48,
    wheelWidth: 0.34,
    wheelPositions: [
      [-0.96, -0.14, -1.48],
      [0.96, -0.14, -1.48],
      [-0.96, -0.14, 1.48],
      [0.96, -0.14, 1.48],
    ],
    suspensionStiffness: 62,
    suspensionRestLength: 0.60,
    dampingRelaxation: 7.8,
    dampingCompression: 9.4,
    maxSuspensionTravel: 0.52,
    frictionSlip: 6.5,
    rollInfluence: 0.09,
    maxEngineForce: 18800,
    maxBrakeForce: 166,
    maxSteer: 0.52,
    maxRpm: 5800,
    audioPitch: 0.76,
    awd: true,
    bodyColor: 0x047857,
    accentColor: 0x111827,
  },
};

// Helical 3D curve for realistic coilover suspension springs
class HelixSpringCurve extends THREE.Curve {
  constructor(radius = 0.065, turns = 7.5, height = 1.0) {
    super();
    this.radius = radius;
    this.turns = turns;
    this.height = height;
  }

  getPoint(t, optionalTarget = new THREE.Vector3()) {
    const angle = t * Math.PI * 2 * this.turns;
    const x = Math.cos(angle) * this.radius;
    const y = (t - 0.5) * this.height;
    const z = Math.sin(angle) * this.radius;
    return optionalTarget.set(x, y, z);
  }
}

function createCrackedGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Dark smoky tinted glass base so damaged windshields & Ferrari glass never turn milky white
  ctx.fillStyle = 'rgba(14, 22, 34, 0.42)';
  ctx.fillRect(0, 0, 256, 256);

  const cx = 128;
  const cy = 128;
  ctx.strokeStyle = 'rgba(215, 232, 248, 0.62)';
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.15;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 0.9;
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
  for (let ring = 22; ring <= 110; ring += 24) {
    ctx.lineWidth = 1.0;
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

  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 488);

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

function createRadiatorFinTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#94a3b8';
  for (let y = 0; y < 128; y += 6) {
    ctx.fillRect(0, y, 128, 2);
  }
  ctx.fillStyle = '#1e293b';
  for (let x = 0; x < 128; x += 16) {
    ctx.fillRect(x, 0, 2, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMetallicFlakeBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 116 + Math.floor(Math.random() * 26);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createHoneycombGrilleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090c12';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = '#374151';
  ctx.lineWidth = 2.5;
  const r = 10;
  const dx = r * 1.65;
  const dy = r * 1.45;
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 18; col++) {
      const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
      const cy = row * dy;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
        const px = cx + Math.cos(a) * (r * 0.78);
        const py = cy + Math.sin(a) * (r * 0.78);
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTexture(code = 'A777MP') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, 250, 58);

  // Region divider
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(190, 3, 3, 58);

  // Main letters/digits
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(code, 98, 35);

  // Region number + flag
  ctx.font = 'bold 21px monospace';
  ctx.fillText('777', 222, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(204, 40, 36, 5);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(204, 45, 36, 5);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(204, 50, 36, 5);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Sculpted automotive fender panel with real semicircular wheel-arch cutout (no flat plastic boxes!)
function createArchedFenderGeometry(length, height, thickness, archOffsetZ, archRadius) {
  const halfL = length * 0.5;
  const shape = new THREE.Shape();
  const bottomY = -height * 0.5;
  const topY = height * 0.5;
  const aLeft = archOffsetZ - archRadius;
  const aRight = archOffsetZ + archRadius;

  shape.moveTo(-halfL, bottomY);
  shape.lineTo(aLeft, bottomY);
  shape.absarc(archOffsetZ, bottomY, archRadius, Math.PI, 0, true);
  shape.lineTo(halfL, bottomY);
  shape.lineTo(halfL, topY - 0.05);
  shape.lineTo(halfL - 0.08, topY);
  shape.lineTo(-halfL + 0.08, topY);
  shape.lineTo(-halfL, topY - 0.05);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 10,
  });
  // Rotate so shape X maps to vehicle Z (front-to-back) and extrude depth maps to vehicle X (width)
  geo.translate(0, 0, -thickness * 0.5);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// Sculpted contoured sedan cabin greenhouse (trapezoid profile with sleek windshield & rear slope)
function createSculptedRoofGeometry(width, height, length) {
  const hw = width * 0.5;
  const hl = length * 0.5;
  const shape = new THREE.Shape();
  shape.moveTo(-hl, 0);
  shape.lineTo(hl, 0);
  shape.lineTo(hl - 0.44, height);
  shape.lineTo(-hl + 0.52, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -hw);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function createProceduralWheel(radius, width, isOffroad, brakeDiscMats) {
  const group = new THREE.Group();

  // Tire rubber cylinder
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x171a1f,
    roughness: 0.88,
    metalness: 0.08,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.name = 'tire_rubber';
  tire.castShadow = true;
  tire.receiveShadow = true;
  group.add(tire);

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

  // Hollow open-ended alloy rim barrel so the glowing brake rotor is clearly visible between spokes!
  const rimGeo = new THREE.CylinderGeometry(radius * 0.66, radius * 0.66, width + 0.016, 18, 1, true);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: isOffroad ? 0x374151 : 0xd4dae3,
    roughness: 0.24,
    metalness: 0.86,
    side: THREE.DoubleSide,
  });
  group.add(new THREE.Mesh(rimGeo, rimMat));

  // Large ventilated brake rotor disc clearly visible behind spokes (glows cherry-red / molten orange!)
  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0xff2200,
    emissiveIntensity: 0.0,
    roughness: 0.3,
    metalness: 0.86,
  });
  brakeDiscMats.push(rotorMat);
  const rotorGeo = new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, width * 0.82, 18);
  rotorGeo.rotateZ(Math.PI / 2);
  const rotor = new THREE.Mesh(rotorGeo, rotorMat);
  group.add(rotor);

  // 5 Motorsport rim spokes sitting slightly proud of the glowing brake rotor
  const spokeMat = new THREE.MeshStandardMaterial({
    color: isOffroad ? 0x1f2937 : 0xb8c0cc,
    roughness: 0.26,
    metalness: 0.86,
  });
  const spokeGeo = new THREE.BoxGeometry(width + 0.022, radius * 1.24, 0.042);
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(spokeGeo, spokeMat);
    s.rotation.x = (i / 5) * Math.PI;
    group.add(s);
  }

  // Center hub nut
  const hubGeo = new THREE.CylinderGeometry(radius * 0.16, radius * 0.16, width + 0.036, 12);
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

    this.spec = VEHICLE_SPECS.modular;
    this.chassisBody = null;
    this.vehicle = null;
    this.chassisGroup = null;
    this.visualRoot = null;
    this.wheelGroups = [];
    this.suspensionRigs = []; // { coil, upperDamper, lowerDamper, lowerArm, upperArm, caliper }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.detachedDebris = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightSpots = [];
    this.headlightCones = [];
    this.headlightLensMats = [];
    this.headlightsBroken = [false, false];
    this.headlightsEnabled = true;
    this.isNightMode = false;
    this.hoodMesh = null;
    this.doorMeshes = { left: null, right: null };
    this.engineFanMesh = null;
    this.windshieldMesh = null;
    this.intactGlassMat = null;
    this.crackedGlassMat = null;

    this.cachedFerrariScene = null;
    this.cachedDriftChassis = null;
    this.cachedDriftWheel = null;
    this.cachedTruckScene = null;
    this.gltfLoader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
    this.gltfLoader.setDRACOLoader(dracoLoader);

    this.crackedTexture = createCrackedGlassTexture();
    this.radiatorTexture = createRadiatorFinTexture();
    this.flakeBumpTexture = createMetallicFlakeBumpTexture();
    this.grilleTexture = createHoneycombGrilleTexture();
    this.plateTexture = createLicensePlateTexture('К777РШ');

    this.stiffnessScale = 1.0;
    this.heightOffset = 0.0;
    this.preStepVel = new CANNON.Vec3();
    this.deformedThisStep = false;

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
      radiator: 0,
      gearbox: 0,
      total: 0,
    };
    this.wheelCamberDamage = [0, 0, 0, 0];
    this.wheelBurst = [false, false, false, false];
    this.wheelBentSteer = 0;
    this.headlightsBroken = [false, false];
    this.lastImpactTime = 0;
    this.lastImpactSpeed = 0;
    this.deformedThisStep = false;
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
    for (const rig of this.suspensionRigs) {
      this.scene.remove(rig.coil);
      this.scene.remove(rig.lowerDamper);
      this.scene.remove(rig.upperPiston);
      this.scene.remove(rig.lowerArm);
      this.scene.remove(rig.upperArm);
      if (rig.caliper) this.scene.remove(rig.caliper);
    }
    this.wheelGroups = [];
    this.suspensionRigs = [];
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightSpots = [];
    this.headlightCones = [];
    this.headlightLensMats = [];
    this.hoodMesh = null;
    this.doorMeshes = { left: null, right: null };
    this.engineFanMesh = null;
    this.interiorWheelMesh = null;
    this.windshieldMesh = null;
  }

  spawn(vehicleId, spawnPos, spawnYaw = 0, onCollideCallback) {
    this.disposeCurrent();
    this.spec = VEHICLE_SPECS[vehicleId] || VEHICLE_SPECS.modular;
    this.onCollideCallback = onCollideCallback;
    this.resetDamageState();

    // 1. Cannon-es Chassis RigidBody (heavy, solid, planted weight with calm damped chassis motion)
    const [hx, hy, hz] = this.spec.chassisHalfExtents;
    this.chassisBody = new CANNON.Body({
      mass: this.spec.mass,
      material: this.chassisMaterial,
      angularDamping: 0.42,
      linearDamping: 0.02,
    });
    if (this.spec.id === 'truck') {
      // Full-height cargo box collider so the upper truck body collides solidly with walls & hangars
      this.chassisBody.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(0, 0.24, 0));
    } else {
      this.chassisBody.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(0, -0.08, 0));
      this.chassisBody.addShape(
        new CANNON.Box(new CANNON.Vec3(hx * 0.78, hy * 0.85, hz * 0.44)),
        new CANNON.Vec3(0, hy * 1.35, 0.12)
      );
    }
    this.chassisBody.position.set(spawnPos.x, spawnPos.y + 0.52, spawnPos.z);
    this.chassisBody.quaternion.setFromEuler(0, spawnYaw, 0);
    this.chassisBody.interpolatedPosition.copy(this.chassisBody.position);
    this.chassisBody.interpolatedQuaternion.copy(this.chassisBody.quaternion);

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
      maxSuspensionForce: 520000,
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

    this.chassisBody.addEventListener('collide', (event) => {
      this.handleCollision(event);
    });

    // 3. Visual Three.js Chassis Group + Realistic Coilover Suspension Rigs
    this.chassisGroup = new THREE.Group();
    this.chassisGroup.position.copy(this.chassisBody.position);
    this.chassisGroup.quaternion.copy(this.chassisBody.quaternion);
    this.scene.add(this.chassisGroup);

    this.buildRealisticSuspensionRigs();

    if (vehicleId === 'ferrari') {
      this.buildProceduralCar('ferrari');
      this.loadAndAttachFerrariGLB();
    } else if (vehicleId === 'drift') {
      this.buildProceduralCar('drift');
      this.loadAndAttachDriftGLB();
    } else if (vehicleId === 'truck') {
      this.buildProceduralCar('offroad');
      this.loadAndAttachTruckGLB();
    } else if (vehicleId === 'modular') {
      this.buildModularV8Car();
      if (this.onStatusChange) this.onStatusChange('ready');
    } else {
      this.buildProceduralCar(vehicleId);
      if (this.onStatusChange) this.onStatusChange('ready');
    }

    this.attachHeadlightSystem();
  }

  buildRealisticSuspensionRigs() {
    // Realistic 3D helical coil springs + shock absorber cylinders + chrome piston rods + A-arm wishbones + brake calipers!
    const springColor =
      this.spec.id === 'offroad' ? 0xef4444 : this.spec.id === 'modular' ? 0x3b82f6 : 0xf59e0b;
    const springMat = new THREE.MeshStandardMaterial({
      color: springColor,
      roughness: 0.28,
      metalness: 0.72,
    });
    const damperBodyMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      roughness: 0.42,
      metalness: 0.78,
    });
    const chromeRodMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.95,
    });
    const armMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.48,
      metalness: 0.82,
    });
    const caliperMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      metalness: 0.55,
    });

    const helixCurve = new HelixSpringCurve(0.068, 6.5, 1.0);
    const coilGeo = new THREE.TubeGeometry(helixCurve, 34, 0.015, 5, false);
    const lowerDamperGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.52, 8);
    const upperPistonGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.65, 6);
    const armGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 6);
    const caliperGeo = new THREE.BoxGeometry(0.08, 0.16, 0.11);

    this.suspensionRigs = [];
    for (let i = 0; i < 4; i++) {
      const coil = new THREE.Mesh(coilGeo, springMat);
      const lowerDamper = new THREE.Mesh(lowerDamperGeo, damperBodyMat);
      const upperPiston = new THREE.Mesh(upperPistonGeo, chromeRodMat);
      const lowerArm = new THREE.Mesh(armGeo, armMat);
      const upperArm = new THREE.Mesh(armGeo, armMat);
      const caliper = new THREE.Mesh(caliperGeo, caliperMat);

      this.scene.add(coil, lowerDamper, upperPiston, lowerArm, upperArm, caliper);
      this.suspensionRigs.push({ coil, lowerDamper, upperPiston, lowerArm, upperArm, caliper });
    }
  }

  attachHeadlightSystem() {
    // Clear previous headlights if any
    for (const s of this.headlightSpots) {
      this.chassisGroup?.remove(s);
      this.chassisGroup?.remove(s.target);
    }
    for (const c of this.headlightCones) {
      this.chassisGroup?.remove(c);
    }
    this.headlightSpots = [];
    this.headlightCones = [];

    const yPos = this.spec.id === 'offroad' ? 0.44 : 0.24;
    const zPos = -2.22;
    const coneGeo = new THREE.ConeGeometry(2.1, 14.5, 14, 1, true);
    coneGeo.rotateX(Math.PI / 2);
    coneGeo.translate(0, 0, -7.25);

    const xs = [-0.66, 0.66];
    for (let i = 0; i < 2; i++) {
      const sx = xs[i];
      const spot = new THREE.SpotLight(0xfff4d8, 8, 82, 0.52, 0.58, 1.25);
      spot.position.set(sx, yPos, zPos);
      spot.target.position.set(sx * 1.15, -1.65, -26);
      spot.castShadow = false; // Keeps mobile FPS silky smooth at 60fps
      this.chassisGroup.add(spot);
      this.chassisGroup.add(spot.target);
      this.headlightSpots.push(spot);

      const coneMat = new THREE.MeshBasicMaterial({
        color: 0xfff3c4,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(sx, yPos, zPos - 0.06);
      cone.rotation.x = -0.06;
      this.chassisGroup.add(cone);
      this.headlightCones.push(cone);
    }

    this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);
  }

  setHeadlightsEnabled(enabled, isNight = this.isNightMode) {
    this.headlightsEnabled = !!enabled;
    this.isNightMode = !!isNight;

    for (let i = 0; i < 2; i++) {
      const working = this.headlightsEnabled && !this.headlightsBroken[i];
      if (this.headlightSpots[i]) {
        // Cull expensive per-pixel SpotLight evaluation during bright daytime for 60 FPS!
        const activeSpot = working && this.isNightMode;
        this.headlightSpots[i].visible = activeSpot;
        this.headlightSpots[i].intensity = activeSpot ? 48 : 0;
      }
      if (this.headlightCones[i]) {
        this.headlightCones[i].visible = working && this.isNightMode;
        this.headlightCones[i].material.opacity = working && this.isNightMode ? 0.11 : 0;
      }
      if (this.headlightLensMats[i]) {
        this.headlightLensMats[i].emissiveIntensity = working ? (this.isNightMode ? 3.2 : 1.5) : 0.0;
        this.headlightLensMats[i].color.setHex(this.headlightsBroken[i] ? 0x262930 : 0xffffff);
      }
    }
  }

  setBrakeHeat(temp01) {
    const t = Math.max(0, Math.min(1, temp01));
    const glow = Math.max(0, (t - 0.14) / 0.86);
    for (const mat of this.brakeDiscMats) {
      mat.emissiveIntensity = glow * glow * 4.8;
      if (t > 0.72) {
        mat.emissive.setHex(0xff7700); // Blazing orange-hot
      } else if (t > 0.35) {
        mat.emissive.setHex(0xff2200); // Bright cherry-red hot
      } else {
        mat.emissive.setHex(0xaa0800); // Warm dark red
      }
    }
  }

  animateEngineParts(dt, rpm, steer = 0) {
    if (this.engineFanMesh && rpm > 50) {
      this.engineFanMesh.rotation.z += dt * (rpm / 120);
    }
    if (this.interiorWheelMesh) {
      this.interiorWheelMesh.rotation.z = -steer * 2.4;
    }
  }

  registerDeformable(mesh, zone, maxDeform = 0.44, enableVertexColors = false) {
    if (!mesh.geometry || !mesh.geometry.attributes.position) return;
    mesh.geometry = mesh.geometry.clone();
    const posAttr = mesh.geometry.attributes.position;
    const origPos = new Float32Array(posAttr.array);

    // Optional per-vertex color buffer so crushed GLB vertices locally scrape to bare dark steel!
    let hasVertexColors = false;
    if (enableVertexColors) {
      const colors = new Float32Array(posAttr.count * 3);
      colors.fill(1.0);
      mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      hasVertexColors = true;
    }

    let origColorHex = null;
    if (!enableVertexColors && mesh.material && mesh.material.color && !Array.isArray(mesh.material)) {
      origColorHex = mesh.material.color.getHex();
    }
    this.deformableMeshes.push({
      mesh,
      origPos,
      zone,
      maxDeform,
      origColorHex,
      hasVertexColors,
      dents: 0,
    });
  }

  // Helper: adds realistic dark inner wheel-well liners + flared wheel arch trims
  addWheelWellsAndFlares(root, trimMat, wheelXs, wheelZs, archR) {
    const linerMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.92,
      metalness: 0.06,
      side: THREE.DoubleSide,
    });
    const linerGeo = new THREE.CylinderGeometry(archR + 0.02, archR + 0.02, 0.36, 16, 1, true, 0, Math.PI);
    linerGeo.rotateZ(Math.PI / 2);

    const flareGeo = new THREE.TorusGeometry(archR + 0.015, 0.032, 7, 16, Math.PI);
    flareGeo.rotateY(Math.PI / 2);

    for (const wz of wheelZs) {
      for (const wx of wheelXs) {
        const liner = new THREE.Mesh(linerGeo, linerMat);
        liner.position.set(wx * 0.92, 0.30, wz);
        root.add(liner);

        const flare = new THREE.Mesh(flareGeo, trimMat);
        flare.position.set(wx > 0 ? wx + 0.11 : wx - 0.11, 0.30, wz);
        root.add(flare);
      }
    }
  }

  // Helper: multi-part automotive headlights (housing + projector + LED DRL strip)
  addSculptedHeadlights(root, yPos, zPos, xOffset, trimMat, chromeMat) {
    const drlMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xe0f2fe,
      emissiveIntensity: 2.2,
      roughness: 0.1,
    });
    for (const sx of [-xOffset, xOffset]) {
      const sign = sx < 0 ? -1 : 1;
      // Dark smoked housing bezel
      const housing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.14), trimMat);
      housing.position.set(sx, yPos, zPos + 0.03);
      housing.rotation.y = sign * 0.14;
      root.add(housing);

      // Chrome projector ring
      const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 12), chromeMat);
      proj.rotation.x = Math.PI / 2;
      proj.position.set(sx - sign * 0.04, yPos, zPos - 0.02);
      root.add(proj);

      // Main luminous lens (individually breakable)
      const lensMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xfff3c4,
        emissiveIntensity: 1.6,
        roughness: 0.08,
        metalness: 0.2,
      });
      this.headlightLensMats.push(lensMat);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.06), lensMat);
      lens.position.set(sx, yPos + 0.01, zPos - 0.03);
      lens.rotation.y = sign * 0.14;
      root.add(lens);

      // Crisp LED DRL brow strip
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, 0.05), drlMat);
      drl.position.set(sx, yPos - 0.065, zPos - 0.035);
      drl.rotation.y = sign * 0.14;
      root.add(drl);
    }
  }

  // Helper: license plates front & rear
  addLicensePlates(root, frontY, frontZ, rearY, rearZ) {
    const plateMat = new THREE.MeshStandardMaterial({
      map: this.plateTexture,
      roughness: 0.32,
      metalness: 0.18,
    });
    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), plateMat);
    fp.position.set(0, frontY, frontZ);
    root.add(fp);

    const rp = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.02), plateMat);
    rp.position.set(0, rearY, rearZ);
    root.add(rp);
  }

  // ============================================================================
  // HIGH-DETAIL SCULPTED MULTI-PART SPORT-SEDAN V8 (Arched fenders, V8 engine, 30+ parts)
  // ============================================================================
  buildModularV8Car() {
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightLensMats = [];
    this.hoodMesh = null;
    this.doorMeshes = { left: null, right: null };
    this.engineFanMesh = null;

    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    const root = new THREE.Group();
    root.position.y = this.spec.chassisMeshOffsetY;
    this.visualRoot = root;
    this.chassisGroup.add(root);

    // Fast glossy metallic automotive finish (avoids heavy dual-lobe MeshPhysicalMaterial clearcoat on mobile GPUs!)
    const makePaintMat = () =>
      new THREE.MeshStandardMaterial({
        color: this.spec.bodyColor,
        metalness: 0.66,
        roughness: 0.19,
        envMapIntensity: 1.15,
      });

    const frameSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.62, metalness: 0.78 });
    const aluminumMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.88 });
    const valveRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.58 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.95 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.48, metalness: 0.42 });
    const carbonMat = new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.34, metalness: 0.55 });
    const grilleMat = new THREE.MeshStandardMaterial({ map: this.grilleTexture, roughness: 0.55, metalness: 0.5 });
    const seatMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.82, metalness: 0.08 });
    const radMat = new THREE.MeshStandardMaterial({ map: this.radiatorTexture, roughness: 0.45, metalness: 0.72 });

    this.intactGlassMat = new THREE.MeshStandardMaterial({
      color: 0x09101d,
      metalness: 0.88,
      roughness: 0.08,
      transparent: true,
      opacity: 0.72,
      envMapIntensity: 1.15,
    });
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    // --- 1. STRUCTURAL CHASSIS FRAME RAILS, SUBFRAMES & QUAD EXHAUST ---
    for (const sx of [-0.52, 0.52]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 4.18), frameSteelMat);
      rail.position.set(sx, 0.18, 0);
      root.add(rail);
    }
    const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.09, 2.45), frameSteelMat);
    floorPan.position.set(0, 0.18, 0.15);
    root.add(floorPan);

    const frontCrashBar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.12), aluminumMat);
    frontCrashBar.position.set(0, 0.34, -2.08);
    root.add(frontCrashBar);
    const rearCrashBar = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 0.12), aluminumMat);
    rearCrashBar.position.set(0, 0.34, 2.12);
    root.add(rearCrashBar);

    const diff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), frameSteelMat);
    diff.position.set(0, 0.18, 1.38);
    root.add(diff);

    for (const sx of [-0.48, -0.34, 0.34, 0.48]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 12), chromeMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(sx, 0.22, 2.30);
      root.add(tip);
    }

    // Wheel wells & flared arches
    this.addWheelWellsAndFlares(root, carbonMat, [-0.87, 0.87], [-1.4, 1.38], 0.44);

    // --- 2. FULL REALISTIC UNDER-HOOD V8 ENGINE ASSEMBLY ---
    const engineGroup = new THREE.Group();
    engineGroup.position.set(0, 0.36, -1.36);

    const block = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.38, 0.72), aluminumMat);
    block.position.y = 0.08;
    engineGroup.add(block);

    for (const side of [-1, 1]) {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.68), aluminumMat);
      head.position.set(side * 0.27, 0.28, 0);
      head.rotation.z = -side * 0.52;
      engineGroup.add(head);

      const valveCover = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.64), valveRedMat);
      valveCover.position.set(side * 0.32, 0.39, 0);
      valveCover.rotation.z = -side * 0.52;
      engineGroup.add(valveCover);

      for (let cyl = 0; cyl < 4; cyl++) {
        const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.22, 7), chromeMat);
        runner.position.set(side * 0.14, 0.44, -0.22 + cyl * 0.15);
        runner.rotation.z = side * 0.45;
        engineGroup.add(runner);
      }
    }

    const plenum = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.62), trimMat);
    plenum.position.set(0, 0.48, 0);
    engineGroup.add(plenum);

    const intakePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.46, 10), chromeMat);
    intakePipe.rotation.x = Math.PI / 2;
    intakePipe.position.set(0.2, 0.44, -0.42);
    engineGroup.add(intakePipe);

    const fanHub = new THREE.Group();
    fanHub.position.set(0, 0.2, -0.41);
    const pulley = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), chromeMat);
    pulley.rotation.x = Math.PI / 2;
    fanHub.add(pulley);
    for (let b = 0; b < 5; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.015), trimMat);
      blade.rotation.z = (b / 5) * Math.PI * 2;
      fanHub.add(blade);
    }
    engineGroup.add(fanHub);
    this.engineFanMesh = fanHub;

    const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.44, 0.08), radMat);
    radiator.position.set(0, 0.16, -0.58);
    engineGroup.add(radiator);

    const battery = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.18), trimMat);
    battery.position.set(-0.56, 0.16, -0.32);
    engineGroup.add(battery);
    root.add(engineGroup);

    // --- 3. DETAILED CABIN INTERIOR (Seats, Dashboard, Rollcage, Steering Wheel) ---
    const dash = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.3, 0.42), trimMat);
    dash.position.set(0, 0.68, -0.52);
    root.add(dash);
    const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 8, 16), trimMat);
    steerWheel.position.set(-0.36, 0.78, -0.26);
    steerWheel.rotation.x = -0.35;
    root.add(steerWheel);

    for (const sx of [-0.36, 0.36]) {
      const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.48), seatMat);
      seatBase.position.set(sx, 0.34, 0.15);
      const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.62, 0.12), seatMat);
      seatBack.position.set(sx, 0.68, 0.36);
      seatBack.rotation.x = -0.18;
      root.add(seatBase, seatBack);
    }

    for (const sx of [-0.75, 0.75]) {
      const aPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.70, 8), trimMat);
      aPillar.position.set(sx, 1.00, -0.55);
      aPillar.rotation.x = 0.64;
      const bPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 8), trimMat);
      bPillar.position.set(sx, 1.00, 0.18);
      const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.68, 8), trimMat);
      cPillar.position.set(sx, 1.00, 0.96);
      cPillar.rotation.x = -0.58;
      root.add(aPillar, bPillar, cPillar);
    }

    // --- 4. SCULPTED DEFORMABLE & DETACHABLE BODY PANELS ---
    const addMeshPart = (geo, x, y, z, mat, zone, rx = 0, detachThreshold = 0, mass = 22, boxSize = [1, 0.4, 1]) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.x = rx;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      this.registerDeformable(mesh, zone, 0.46);
      if (detachThreshold > 0) {
        this.detachableParts.push({
          mesh,
          zone,
          threshold: detachThreshold,
          detached: false,
          origParent: root,
          origPos: mesh.position.clone(),
          origQuat: mesh.quaternion.clone(),
          size: boxSize,
          mass,
        });
      }
      return mesh;
    };

    const addPart = (w, h, d, sx, sy, sz, x, y, z, mat, zone, rx = 0, detachThreshold = 0, mass = 22) =>
      addMeshPart(new THREE.BoxGeometry(w, h, d, sx, sy, sz), x, y, z, mat, zone, rx, detachThreshold, mass, [w, h, d]);

    // Sculpted Sloped Hood + Power-Dome Bulge (Detachable -> reveals spinning V8!)
    this.hoodMesh = addPart(1.60, 0.09, 1.44, 8, 2, 10, 0, 0.87, -1.42, makePaintMat(), 'front', 0.08, 0.52, 24);
    const powerDome = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 1.02), makePaintMat());
    powerDome.position.set(0, 0.05, 0.04);
    this.hoodMesh.add(powerDome);
    for (const sx of [-0.34, 0.34]) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.24), trimMat);
      vent.position.set(sx, 0.055, -0.22);
      this.hoodMesh.add(vent);
    }

    // Sculpted Front Fenders with real arched wheel cutouts!
    const frontFenderGeo = createArchedFenderGeometry(1.48, 0.56, 0.16, 0.02, 0.45);
    addMeshPart(frontFenderGeo, -0.87, 0.57, -1.40, makePaintMat(), 'left', 0, 0.72, 18, [0.22, 0.56, 1.48]);
    addMeshPart(frontFenderGeo, 0.87, 0.57, -1.40, makePaintMat(), 'right', 0, 0.72, 18, [0.22, 0.56, 1.48]);

    // Sculpted Rear Quarter Panels with real arched wheel cutouts!
    const rearQuarterGeo = createArchedFenderGeometry(1.38, 0.60, 0.18, -0.14, 0.45);
    addMeshPart(rearQuarterGeo, -0.86, 0.59, 1.52, makePaintMat(), 'left', 0, 0, 22, [0.22, 0.60, 1.38]);
    addMeshPart(rearQuarterGeo, 0.86, 0.59, 1.52, makePaintMat(), 'right', 0, 0, 22, [0.22, 0.60, 1.38]);

    // Sculpted Left & Right Doors with chrome door handles + lower crease
    this.doorMeshes.left = addPart(0.14, 0.56, 1.54, 2, 5, 8, -0.89, 0.55, 0.10, makePaintMat(), 'left', 0, 0.64, 26);
    this.doorMeshes.right = addPart(0.14, 0.56, 1.54, 2, 5, 8, 0.89, 0.55, 0.10, makePaintMat(), 'right', 0, 0.64, 26);
    for (const [door, sign] of [[this.doorMeshes.left, -1], [this.doorMeshes.right, 1]]) {
      const handleF = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
      handleF.position.set(sign * 0.08, 0.14, -0.12);
      const handleR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
      handleR.position.set(sign * 0.08, 0.14, 0.52);
      const trimLine = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.035, 1.50), trimMat);
      trimLine.position.set(sign * 0.075, -0.16, 0);
      door.add(handleF, handleR, trimLine);
    }

    // Lower Carbon Aero Side Skirts
    for (const sx of [-0.92, 0.92]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 1.66), carbonMat);
      skirt.position.set(sx, 0.24, 0.08);
      root.add(skirt);
    }

    // Sculpted Side Mirrors on Stalks (detachable!)
    addPart(0.20, 0.11, 0.14, 2, 2, 2, -1.04, 0.88, -0.44, makePaintMat(), 'left', 0, 0.25, 4);
    addPart(0.20, 0.11, 0.14, 2, 2, 2, 1.04, 0.88, -0.44, makePaintMat(), 'right', 0, 0.25, 4);

    // Sculpted Trunk Lid + Carbon GT Wing Spoiler
    addPart(1.56, 0.12, 1.06, 8, 2, 7, 0, 0.88, 1.68, makePaintMat(), 'rear', -0.05, 0.56, 20);
    addPart(1.80, 0.06, 0.26, 6, 1, 2, 0, 1.14, 2.10, carbonMat, 'rear', 0.12, 0.34, 8);
    for (const sx of [-0.52, 0.52]) {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.25, 0.16), trimMat);
      pylon.position.set(sx, 1.00, 2.08);
      root.add(pylon);
    }

    // Contoured Roof + Shark-Fin Antenna
    addPart(1.52, 0.08, 1.46, 7, 2, 8, 0, 1.28, 0.20, makePaintMat(), 'roof');
    const sharkFin = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 4), trimMat);
    sharkFin.position.set(0, 1.35, 0.72);
    sharkFin.rotation.x = -0.35;
    root.add(sharkFin);

    // Sculpted Front Bumper + Aero Splitter + Recessed Honeycomb Grille + Badge
    const fBumper = addPart(1.94, 0.30, 0.28, 8, 3, 2, 0, 0.33, -2.24, makePaintMat(), 'front', 0, 0.38, 18);
    const fSplitter = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.32), carbonMat);
    fSplitter.position.set(0, -0.15, -0.04);
    const fLowerIntake = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.14, 0.05), grilleMat);
    fLowerIntake.position.set(0, -0.04, -0.14);
    fBumper.add(fSplitter, fLowerIntake);

    const grilleFrame = addPart(1.06, 0.24, 0.10, 6, 2, 1, 0, 0.58, -2.18, chromeMat, 'front', 0, 0.45, 8);
    const grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.19, 0.11), grilleMat);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14), chromeMat);
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 0, -0.06);
    grilleFrame.add(grilleMesh, badge);

    // Sculpted Rear Bumper + Rear Diffuser Fins
    const rBumper = addPart(1.94, 0.32, 0.28, 8, 3, 2, 0, 0.35, 2.26, makePaintMat(), 'rear', 0, 0.42, 18);
    const rDiffuser = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.12), carbonMat);
    rDiffuser.position.set(0, -0.11, 0.10);
    rBumper.add(rDiffuser);
    for (const fx of [-0.52, -0.22, 0.22, 0.52]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.14), trimMat);
      fin.position.set(fx, -0.12, 0.13);
      rBumper.add(fin);
    }

    // Flush-mounted Windshield, Rear Window & Side Windows
    const wsGeo = new THREE.BoxGeometry(1.46, 0.58, 0.05, 4, 4, 1);
    this.windshieldMesh = new THREE.Mesh(wsGeo, this.intactGlassMat);
    this.windshieldMesh.position.set(0, 1.02, -0.58);
    this.windshieldMesh.rotation.x = -0.66;
    root.add(this.windshieldMesh);

    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.54, 0.05), this.intactGlassMat);
    rearGlass.position.set(0, 1.02, 0.98);
    rearGlass.rotation.x = 0.60;
    root.add(rearGlass);

    for (const sx of [-0.76, 0.76]) {
      const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.40, 1.38), this.intactGlassMat);
      sideWin.position.set(sx, 1.03, 0.20);
      root.add(sideWin);
    }

    // Multi-part Sculpted Headlights + DRLs, Tail Lights & License Plates
    this.addSculptedHeadlights(root, 0.60, -2.17, 0.69, trimMat, chromeMat);
    this.addTailLights(root, 0.66, 2.24, 0.68);
    this.addLicensePlates(root, 0.33, -2.40, 0.44, 2.41);

    // 4 Procedural Wheels with Glowing Brake Discs
    for (let i = 0; i < 4; i++) {
      const wg = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, false, this.brakeDiscMats);
      this.scene.add(wg);
      this.wheelGroups.push(wg);
    }
  }

  buildProceduralCar(style) {
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightLensMats = [];
    this.hoodMesh = null;
    this.doorMeshes = { left: null, right: null };
    this.engineFanMesh = null;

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

    const decalTex = isSedan ? createCrashTestDecalTexture('#e67e00') : null;
    const makePaintMat = (useDecal = false) =>
      new THREE.MeshStandardMaterial({
        color: this.spec.bodyColor,
        map: useDecal ? decalTex : null,
        metalness: isGT ? 0.68 : isSedan ? 0.60 : 0.48,
        roughness: isGT ? 0.18 : isSedan ? 0.20 : 0.25,
        envMapIntensity: 1.12,
      });

    const trimMat = new THREE.MeshStandardMaterial({
      color: this.spec.accentColor,
      roughness: 0.48,
      metalness: 0.40,
      envMapIntensity: 0.72,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe3ee,
      roughness: 0.14,
      metalness: 0.94,
      envMapIntensity: 1.0,
    });
    const grilleMat = new THREE.MeshStandardMaterial({
      map: this.grilleTexture,
      roughness: 0.55,
      metalness: 0.48,
    });
    const frameSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.65, metalness: 0.75 });

    this.intactGlassMat = new THREE.MeshStandardMaterial({
      color: 0x09101d,
      metalness: 0.88,
      roughness: 0.08,
      transparent: true,
      opacity: 0.74,
      envMapIntensity: 1.12,
    });
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    const addMeshPanel = (geo, x, y, z, mat, zone, rx = 0, detachable = false, boxSize = [1, 0.4, 1], mass = 22) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.x = rx;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      root.add(mesh);
      this.registerDeformable(mesh, zone, isGT ? 0.36 : 0.48);
      if (detachable) {
        this.detachableParts.push({
          mesh,
          zone,
          threshold: zone === 'front' ? 0.46 : 0.54,
          detached: false,
          origParent: root,
          origPos: mesh.position.clone(),
          origQuat: mesh.quaternion.clone(),
          size: boxSize,
          mass,
        });
      }
      return mesh;
    };

    const addPanel = (w, h, d, sx, sy, sz, x, y, z, mat, zone, rx = 0, detachable = false) =>
      addMeshPanel(new THREE.BoxGeometry(w, h, d, sx, sy, sz), x, y, z, mat, zone, rx, detachable, [w, h, d], 22);

    // =========================================================================
    // FULLY SCULPTED MODERN 4-DOOR CRASH-TEST SEDAN (Arched fenders, detailed interior & fascia!)
    // =========================================================================
    if (isSedan) {
      // Underbody chassis floor & steel rails + visible engine bay under hood
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.10, 3.96), frameSteelMat);
      floor.position.set(0, 0.18, 0);
      root.add(floor);

      const subEngine = new THREE.Mesh(
        new THREE.BoxGeometry(0.66, 0.40, 0.76),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 })
      );
      subEngine.position.set(0, 0.46, -1.36);
      root.add(subEngine);
      const redHead = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.10, 0.64),
        new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.32, metalness: 0.52 })
      );
      redHead.position.set(0, 0.68, -1.36);
      root.add(redHead);

      // Dark wheel wells & flared wheel arches
      this.addWheelWellsAndFlares(root, trimMat, [-0.85, 0.85], [-1.38, 1.38], 0.44);

      // Sculpted Arched Front Fenders
      const fFenderGeo = createArchedFenderGeometry(1.46, 0.56, 0.17, 0.02, 0.44);
      addMeshPanel(fFenderGeo, -0.85, 0.56, -1.38, makePaintMat(false), 'left', 0, false, [0.22, 0.56, 1.46]);
      addMeshPanel(fFenderGeo, 0.85, 0.56, -1.38, makePaintMat(false), 'right', 0, false, [0.22, 0.56, 1.46]);

      // Sculpted Arched Rear Quarter Panels
      const rQuarterGeo = createArchedFenderGeometry(1.36, 0.58, 0.18, -0.12, 0.44);
      addMeshPanel(rQuarterGeo, -0.84, 0.58, 1.50, makePaintMat(false), 'left', 0, false, [0.22, 0.58, 1.36]);
      addMeshPanel(rQuarterGeo, 0.84, 0.58, 1.50, makePaintMat(false), 'right', 0, false, [0.22, 0.58, 1.36]);

      // Detachable & Swingable Left/Right Doors with crash-test target decals & chrome handles!
      this.doorMeshes.left = addPanel(0.15, 0.56, 1.52, 2, 5, 8, -0.87, 0.55, 0.10, makePaintMat(true), 'left', 0, true);
      this.doorMeshes.right = addPanel(0.15, 0.56, 1.52, 2, 5, 8, 0.87, 0.55, 0.10, makePaintMat(true), 'right', 0, true);
      for (const [door, sign] of [[this.doorMeshes.left, -1], [this.doorMeshes.right, 1]]) {
        const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
        h1.position.set(sign * 0.08, 0.14, -0.14);
        const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.16), chromeMat);
        h2.position.set(sign * 0.08, 0.14, 0.48);
        const molding = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 1.48), trimMat);
        molding.position.set(sign * 0.075, -0.14, 0);
        door.add(h1, h2, molding);
      }

      // Sculpted Hood with subtle center character ridges (detachable!)
      this.hoodMesh = addPanel(1.56, 0.09, 1.42, 8, 2, 10, 0, 0.86, -1.40, makePaintMat(true), 'front', 0.07, true);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 1.15), makePaintMat(false));
      ridge.position.set(0, 0.04, 0.02);
      this.hoodMesh.add(ridge);

      // Sculpted Trunk Deck + Subtle Lip Spoiler
      const trunk = addPanel(1.54, 0.14, 1.06, 8, 2, 7, 0, 0.86, 1.66, makePaintMat(false), 'rear', -0.05, true);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.05, 0.12), trimMat);
      lip.position.set(0, 0.08, 0.48);
      trunk.add(lip);

      // Sculpted Tapered Greenhouse Cabin (extruded trapezoidal profile -> real sedan silhouette!)
      const cabinGeo = createSculptedRoofGeometry(1.48, 0.56, 2.08);
      addMeshPanel(cabinGeo, 0, 0.84, 0.18, makePaintMat(false), 'roof', 0, false, [1.48, 0.56, 2.08]);

      // Flush-mounted Windshield, Rear Glass, and Side Windows + B-Pillar divider
      this.windshieldMesh = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.05, 4, 4, 1), this.intactGlassMat);
      this.windshieldMesh.position.set(0, 1.11, -0.60);
      this.windshieldMesh.rotation.x = -0.74;
      root.add(this.windshieldMesh);

      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.58, 0.05), this.intactGlassMat);
      rearWin.position.set(0, 1.11, 0.99);
      rearWin.rotation.x = 0.68;
      root.add(rearWin);

      for (const sx of [-0.76, 0.76]) {
        const sWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 1.36), this.intactGlassMat);
        sWin.position.set(sx, 1.08, 0.18);
        root.add(sWin);
        const bPil = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 0.09), trimMat);
        bPil.position.set(sx, 1.08, 0.22);
        root.add(bPil);
      }

      // Side mirrors + Side skirts
      addPanel(0.18, 0.10, 0.13, 2, 2, 2, -1.01, 0.87, -0.44, makePaintMat(false), 'left', 0, true);
      addPanel(0.18, 0.10, 0.13, 2, 2, 2, 1.01, 0.87, -0.44, makePaintMat(false), 'right', 0, true);
      for (const sx of [-0.89, 0.89]) {
        const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.09, 1.62), trimMat);
        skirt.position.set(sx, 0.23, 0.08);
        root.add(skirt);
      }

      // Sculpted Front & Rear Bumpers + Honeycomb Grille + Fog Lights + Twin Chrome Exhaust
      const fBumper = addPanel(1.90, 0.30, 0.28, 8, 2, 2, 0, 0.32, -2.22, makePaintMat(false), 'front', 0, true);
      const fLip = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.06, 0.30), trimMat);
      fLip.position.set(0, -0.14, -0.02);
      const fIntake = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.12, 0.05), grilleMat);
      fIntake.position.set(0, -0.04, -0.14);
      fBumper.add(fLip, fIntake);

      const rBumper = addPanel(1.90, 0.32, 0.28, 8, 2, 2, 0, 0.34, 2.24, makePaintMat(false), 'rear', 0, true);
      const rValance = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 0.08), trimMat);
      rValance.position.set(0, -0.10, 0.11);
      rBumper.add(rValance);

      for (const sx of [-0.46, 0.46]) {
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), chromeMat);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(sx, 0.22, 2.29);
        root.add(tip);
      }

      // Radiator grille with chrome slats
      const grilleSurround = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.22, 0.10), chromeMat);
      grilleSurround.position.set(0, 0.56, -2.16);
      const grilleCore = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.17, 0.11), grilleMat);
      grilleSurround.add(grilleCore);
      root.add(grilleSurround);

      this.addSculptedHeadlights(root, 0.58, -2.16, 0.68, trimMat, chromeMat);
      this.addTailLights(root, 0.64, 2.22, 0.66);
      this.addLicensePlates(root, 0.32, -2.38, 0.44, 2.39);

      for (let i = 0; i < 4; i++) {
        const wg = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, false, this.brakeDiscMats);
        this.scene.add(wg);
        this.wheelGroups.push(wg);
      }
      return;
    }

    // =========================================================================
    // OFFROAD 4x4 & FALLBACK GT BODY
    // =========================================================================
    const bodyW = isOffroad ? 2.0 : 1.88;
    const bodyH = isOffroad ? 0.72 : 0.52;
    const bodyL = isOffroad ? 4.4 : 4.25;

    const subEngine = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.42, 0.78),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.8 })
    );
    subEngine.position.set(0, 0.48, -1.38);
    root.add(subEngine);

    if (isOffroad) {
      this.addWheelWellsAndFlares(root, trimMat, [-0.96, 0.96], [-1.48, 1.48], 0.54);
    }

    addPanel(bodyW, bodyH, bodyL * 0.58, 8, 5, 10, 0, bodyH * 0.55, 0.1, makePaintMat(), 'side');

    const hoodY = isOffroad ? 0.96 : 0.62;
    const hoodL = isGT ? 1.45 : 1.38;
    this.hoodMesh = addPanel(
      bodyW * 0.96,
      0.24,
      hoodL,
      8,
      3,
      10,
      0,
      hoodY,
      -1.42,
      makePaintMat(),
      'front',
      isGT ? 0.14 : 0.05,
      true
    );

    addPanel(0.32, bodyH * 0.9, 1.45, 3, 4, 8, -bodyW * 0.43, bodyH * 0.52, -1.4, makePaintMat(), 'left');
    addPanel(0.32, bodyH * 0.9, 1.45, 3, 4, 8, bodyW * 0.43, bodyH * 0.52, -1.4, makePaintMat(), 'right');

    if (isOffroad) {
      addPanel(0.2, 0.62, 1.55, 2, 4, 8, -bodyW * 0.44, 0.92, 1.45, makePaintMat(), 'left');
      addPanel(0.2, 0.62, 1.55, 2, 4, 8, bodyW * 0.44, 0.92, 1.45, makePaintMat(), 'right');
      addPanel(bodyW * 0.92, 0.56, 0.16, 6, 4, 2, 0, 0.88, 2.2, makePaintMat(), 'rear', 0, true);
    } else {
      addPanel(bodyW * 0.96, bodyH * 0.88, 1.15, 8, 4, 8, 0, bodyH * 0.56, 1.62, makePaintMat(), 'rear');
    }

    const cabinW = bodyW * 0.84;
    const cabinH = isOffroad ? 0.72 : 0.46;
    const cabinL = isOffroad ? 1.65 : 1.55;
    const cabinZ = isOffroad ? -0.05 : 0.18;
    const cabinY = bodyH + cabinH * 0.52;
    addPanel(cabinW, cabinH, cabinL, 6, 4, 8, 0, cabinY, cabinZ, makePaintMat(), 'roof');

    const wsGeo = new THREE.BoxGeometry(cabinW * 0.92, cabinH * 0.88, 0.08, 4, 4, 1);
    this.windshieldMesh = new THREE.Mesh(wsGeo, this.intactGlassMat);
    this.windshieldMesh.position.set(0, cabinY - 0.02, cabinZ - cabinL * 0.51);
    this.windshieldMesh.rotation.x = isOffroad ? -0.34 : -0.82;
    root.add(this.windshieldMesh);

    const sideGlassGeo = new THREE.BoxGeometry(cabinW + 0.04, cabinH * 0.66, cabinL * 0.76);
    const sideGlass = new THREE.Mesh(sideGlassGeo, this.intactGlassMat);
    sideGlass.position.set(0, cabinY + 0.02, cabinZ);
    root.add(sideGlass);

    const fBumperZ = isOffroad ? -2.3 : -2.22;
    addPanel(bodyW * 1.02, isOffroad ? 0.34 : 0.3, 0.28, 8, 2, 2, 0, 0.28, fBumperZ, trimMat, 'front', 0, true);
    addPanel(bodyW * 1.02, 0.3, 0.26, 8, 2, 2, 0, 0.3, 2.26, trimMat, 'rear', 0, true);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.56, 0.24, 0.12), grilleMat);
    grille.position.set(0, 0.56, -2.18);
    root.add(grille);

    if (isOffroad) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(cabinW * 0.86, 0.12, 0.14), chromeMat);
      bar.position.set(0, cabinY + cabinH * 0.56, cabinZ - cabinL * 0.38);
      root.add(bar);
      this.addLicensePlates(root, 0.30, -2.45, 0.32, 2.40);
    }

    this.addSculptedHeadlights(root, isOffroad ? 0.72 : 0.54, -2.17, 0.66, trimMat, chromeMat);
    this.addTailLights(root, isOffroad ? 0.78 : 0.58, 2.21, 0.68);

    for (let i = 0; i < 4; i++) {
      const wg = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, isOffroad, this.brakeDiscMats);
      this.scene.add(wg);
      this.wheelGroups.push(wg);
    }
  }

  addTailLights(parent, yPos, zPos, xOffset) {
    for (const sx of [-xOffset, xOffset]) {
      const brakeMat = new THREE.MeshStandardMaterial({
        color: 0x7f1d1d,
        emissive: 0xff1111,
        emissiveIntensity: 0.45,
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
        if (this.spec.id === 'ferrari') {
          this.applyFerrariScene(gltf.scene.clone(true));
        }
        if (this.onStatusChange) this.onStatusChange('ready');
      },
      undefined,
      () => {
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
    this.brakeDiscMats = [];
    this.headlightLensMats = [];
    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: 0xc81018,
      metalness: 0.58,
      roughness: 0.24,
      envMapIntensity: 0.9,
      vertexColors: true,
    });
    const detailsMat = new THREE.MeshStandardMaterial({
      color: 0x7c8696,
      metalness: 0.78,
      roughness: 0.32,
      envMapIntensity: 0.65,
      vertexColors: true,
    });
    const darkTrimMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e26,
      metalness: 0.32,
      roughness: 0.58,
      envMapIntensity: 0.45,
      vertexColors: true,
    });
    const cabinDarkMat = new THREE.MeshStandardMaterial({
      color: 0x181b22,
      metalness: 0.18,
      roughness: 0.78,
      envMapIntensity: 0.3,
    });
    const nativeTailMat = new THREE.MeshStandardMaterial({
      color: 0x991111,
      emissive: 0xff1111,
      emissiveIntensity: 0.45,
      metalness: 0.35,
      roughness: 0.16,
    });
    const nativeHeadlightMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff6dc,
      emissiveIntensity: 1.6,
      metalness: 0.35,
      roughness: 0.08,
      transparent: true,
      opacity: 0.92,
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
        // Clearly visible glowing brake rotor disc behind the Ferrari rim spokes!
        const rotorMat = new THREE.MeshStandardMaterial({
          color: 0x94a3b8,
          emissive: 0xff2200,
          emissiveIntensity: 0.0,
          roughness: 0.3,
          metalness: 0.88,
        });
        this.brakeDiscMats.push(rotorMat);
        const rotorGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 16);
        rotorGeo.rotateZ(Math.PI / 2);
        wrapper.add(new THREE.Mesh(rotorGeo, rotorMat));

        wrapper.add(wheelNode);
        this.scene.add(wrapper);
        extractedWheels.push(wrapper);
      } else {
        const fallbackW = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, false, this.brakeDiscMats);
        this.scene.add(fallbackW);
        extractedWheels.push(fallbackW);
      }
    }
    this.wheelGroups = extractedWheels;

    // Hook Ferrari's OWN native GLB taillights & xenon projectors (zero bolted-on fake lamp boxes!)
    this.brakeLights.push(nativeTailMat);
    this.headlightLensMats.push(nativeHeadlightMat, nativeHeadlightMat);

    ferrariRoot.position.set(0, -0.42, 0);
    ferrariRoot.traverse((child) => {
      if (!child.isMesh) return;

      const matName = (child.material?.name || '').toLowerCase();
      const meshName = (child.name || '').toLowerCase();

      if (meshName.includes('shadow') || matName.includes('shadow') || meshName.includes('plane')) {
        child.visible = false;
        return;
      }

      child.castShadow = true;
      child.receiveShadow = true;

      // Only skip strictly central cabin meshes (seats/carpet/steering wheel inside [-0.86..+0.86]).
      // IMPORTANT: ferrari.glb's `interior_dark` (material `Interior_light`!) and `interior_light`
      // span the FULL exterior bumper-to-bumper shell [-2.24..+2.24] just 1cm inside `body`!
      // They MUST deform in lockstep with `body` and use dark chassis trim so they NEVER poke
      // out as white patches when the red body panels dent inward!
      const isCabinOnlyPart =
        meshName.includes('leather') ||
        meshName.includes('steering') ||
        meshName.includes('carpet') ||
        meshName === 'trim' ||
        matName.includes('leather') ||
        matName.includes('carpet');

      let useVertexScrape = false;
      if (matName.includes('body') || meshName.includes('body')) {
        child.material = bodyPaintMat;
        useVertexScrape = true;
      } else if (matName.includes('taillight')) {
        child.material = nativeTailMat;
      } else if (matName.includes('projector')) {
        child.material = nativeHeadlightMat;
      } else if (matName.includes('glass') || meshName.includes('glass')) {
        child.material = glassMat;
        if (!this.windshieldMesh) this.windshieldMesh = child;
      } else if (isCabinOnlyPart && (matName.includes('carpet') || matName.includes('carbon') || matName.includes('interior'))) {
        child.material = cabinDarkMat;
      } else if (
        matName.includes('carbon') ||
        matName.includes('trim') ||
        matName.includes('interior_dark') ||
        matName.includes('interior_light') ||
        matName.includes('plastic_gray') ||
        meshName.includes('interior_dark') ||
        meshName.includes('interior_light') ||
        meshName.includes('grills') ||
        meshName.includes('wipers')
      ) {
        child.material = darkTrimMat;
        useVertexScrape = !isCabinOnlyPart;
      } else if (matName.includes('rim') || matName.includes('chrome') || matName.includes('metal')) {
        child.material = detailsMat;
        useVertexScrape = !isCabinOnlyPart;
      } else if (child.material && child.material.envMapIntensity !== undefined) {
        child.material.envMapIntensity = 0.55;
      }

      if (!isCabinOnlyPart) {
        this.registerDeformable(child, 'body', 1.18, useVertexScrape);
      }
    });

    this.visualRoot = ferrariRoot;
    this.chassisGroup.add(ferrariRoot);
    this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);
  }

  loadAndAttachDriftGLB() {
    if (this.cachedDriftChassis && this.cachedDriftWheel) {
      this.applyDriftScene(this.cachedDriftChassis.clone(true), this.cachedDriftWheel.clone(true));
      if (this.onStatusChange) this.onStatusChange('ready');
      return;
    }

    if (this.onStatusChange) this.onStatusChange('loading_model');
    let chassisGltf = this.cachedDriftChassis;
    let wheelGltf = this.cachedDriftWheel;
    let failed = false;

    const tryFinish = () => {
      if (failed) {
        if (this.onStatusChange) this.onStatusChange('ready');
        return;
      }
      if (chassisGltf && wheelGltf) {
        if (this.spec.id === 'drift') {
          this.applyDriftScene(chassisGltf.clone(true), wheelGltf.clone(true));
        }
        if (this.onStatusChange) this.onStatusChange('ready');
      }
    };

    if (!chassisGltf) {
      this.gltfLoader.load(
        DRIFT_CHASSIS_URL,
        (gltf) => {
          this.cachedDriftChassis = gltf.scene;
          chassisGltf = gltf.scene;
          tryFinish();
        },
        undefined,
        () => {
          failed = true;
          tryFinish();
        }
      );
    }
    if (!wheelGltf) {
      this.gltfLoader.load(
        DRIFT_WHEEL_URL,
        (gltf) => {
          this.cachedDriftWheel = gltf.scene;
          wheelGltf = gltf.scene;
          tryFinish();
        },
        undefined,
        () => {
          failed = true;
          tryFinish();
        }
      );
    }
  }

  applyDriftScene(driftRoot, wheelProto) {
    if (!this.chassisGroup) return;
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightLensMats = [];
    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    const bodyPaintMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.72,
      roughness: 0.18,
      envMapIntensity: 1.15,
      vertexColors: true,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.45,
      roughness: 0.36,
      envMapIntensity: 0.8,
      vertexColors: true,
    });
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd1d5db,
      metalness: 0.9,
      roughness: 0.16,
      vertexColors: true,
    });
    const brakeMat = new THREE.MeshStandardMaterial({
      color: 0x991111,
      emissive: 0xff1111,
      emissiveIntensity: 0.45,
      roughness: 0.18,
    });
    const headMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xfff3c4,
      emissiveIntensity: 1.5,
      roughness: 0.12,
    });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.88,
      roughness: 0.08,
      transparent: true,
      opacity: 0.72,
    });
    this.intactGlassMat = glassMat;
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    this.brakeLights.push(brakeMat);
    this.headlightLensMats.push(headMat, headMat);

    // Orient +Z model to -Z forward with sleek low stance over wheel track
    driftRoot.rotation.y = Math.PI;
    driftRoot.position.set(0, -0.06, 0.2);

    const interiorWheel = driftRoot.getObjectByName('Wheel');
    if (interiorWheel) {
      this.interiorWheelMesh = interiorWheel;
    }

    driftRoot.traverse((child) => {
      if (!child.isMesh) return;
      const matName = (child.material?.name || '').toLowerCase();
      const meshName = (child.name || '').toLowerCase();
      child.castShadow = true;
      child.receiveShadow = true;

      const isCockpitPart =
        meshName.includes('meter') ||
        meshName.includes('pointer') ||
        meshName.includes('wheel');

      let useVertexScrape = false;
      if (matName.includes('bodypaint_accent')) {
        child.material = accentMat;
        useVertexScrape = !isCockpitPart;
      } else if (matName.includes('bodypaint')) {
        child.material = bodyPaintMat;
        useVertexScrape = !isCockpitPart;
      } else if (matName.includes('brakelight')) {
        child.material = brakeMat;
      } else if (matName.includes('headlight')) {
        child.material = headMat;
      } else if (matName.includes('glass') || meshName.includes('glass')) {
        child.material = glassMat;
        if (!this.windshieldMesh) this.windshieldMesh = child;
      } else if (matName.includes('chrome')) {
        child.material = chromeMat;
        useVertexScrape = !isCockpitPart;
      } else if (matName.includes('black') || matName.includes('undercarriage')) {
        child.material = accentMat;
        useVertexScrape = !isCockpitPart;
      }

      if (!isCockpitPart) {
        this.registerDeformable(child, 'body', 1.05, useVertexScrape);
      }
    });

    // Attach 4 real Draco 3D wheels with internal glowing brake rotors
    for (let i = 0; i < 4; i++) {
      const wrapper = new THREE.Group();
      const wClone = wheelProto.clone(true);
      wClone.scale.setScalar(1.09);
      // Mirror right-side wheels so alloy face always points outward
      if (i % 2 === 1) {
        wClone.rotation.y = Math.PI;
      }
      wClone.traverse((c) => {
        if (c.isMesh) {
          c.castShadow = true;
          c.receiveShadow = true;
        }
      });
      const rotorMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        emissive: 0xff2200,
        emissiveIntensity: 0.0,
        roughness: 0.3,
        metalness: 0.88,
      });
      this.brakeDiscMats.push(rotorMat);
      const rotorGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16);
      rotorGeo.rotateZ(Math.PI / 2);
      wrapper.add(new THREE.Mesh(rotorGeo, rotorMat));
      wrapper.add(wClone);
      this.scene.add(wrapper);
      this.wheelGroups.push(wrapper);
    }

    this.visualRoot = driftRoot;
    this.chassisGroup.add(driftRoot);
    this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);
  }

  loadAndAttachTruckGLB() {
    if (this.cachedTruckScene) {
      this.applyTruckScene(this.cachedTruckScene.clone(true));
      if (this.onStatusChange) this.onStatusChange('ready');
      return;
    }

    if (this.onStatusChange) this.onStatusChange('loading_model');

    this.gltfLoader.load(
      TRUCK_GLB_URL,
      (gltf) => {
        this.cachedTruckScene = gltf.scene;
        if (this.spec.id === 'truck') {
          this.applyTruckScene(gltf.scene.clone(true));
        }
        if (this.onStatusChange) this.onStatusChange('ready');
      },
      undefined,
      () => {
        if (this.onStatusChange) this.onStatusChange('ready');
      }
    );
  }

  applyTruckScene(truckRoot) {
    if (!this.chassisGroup) return;
    if (this.visualRoot) {
      this.chassisGroup.remove(this.visualRoot);
    }
    this.deformableMeshes = [];
    this.detachableParts = [];
    this.brakeLights = [];
    this.reverseLights = [];
    this.brakeDiscMats = [];
    this.headlightLensMats = [];
    for (const wg of this.wheelGroups) {
      this.scene.remove(wg);
    }
    this.wheelGroups = [];

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      metalness: 0.82,
      roughness: 0.1,
      transparent: true,
      opacity: 0.72,
    });
    this.intactGlassMat = glassMat;
    this.crackedGlassMat = new THREE.MeshStandardMaterial({
      map: this.crackedTexture,
      transparent: true,
      opacity: 0.88,
      roughness: 0.45,
    });

    // Orient Cesium Milk Truck to face -Z and sit wheel arches directly over the 4 independent wheel hubs
    truckRoot.rotation.y = Math.PI;
    truckRoot.scale.setScalar(0.86);
    truckRoot.position.set(0, -0.92, 0.0);

    truckRoot.traverse((child) => {
      const nodeName = (child.name || '').toLowerCase();
      // Hide combined axle wheel nodes so 4 independent physics wheels drive cleanly
      if (nodeName.includes('wheel')) {
        child.visible = false;
        return;
      }
      if (!child.isMesh) return;
      const matName = (child.material?.name || '').toLowerCase();
      child.castShadow = true;
      child.receiveShadow = true;

      let useVertexScrape = false;
      if (matName.includes('glass')) {
        child.material = glassMat;
        if (!this.windshieldMesh) this.windshieldMesh = child;
      } else if (child.material) {
        child.material = child.material.clone();
        child.material.vertexColors = true;
        if (child.material.roughness !== undefined) {
          child.material.roughness = Math.min(0.55, child.material.roughness);
        }
        useVertexScrape = true;
      }
      this.registerDeformable(child, 'body', 1.1, useVertexScrape);
    });

    // Subtle integrated rear brake/reverse bars on cargo box rear face
    this.addTailLights(truckRoot, 0.82, -2.42, 0.92);

    // 4 independent heavy off-road/cargo wheels with glowing brake discs
    for (let i = 0; i < 4; i++) {
      const wg = createProceduralWheel(this.spec.wheelRadius, this.spec.wheelWidth, true, this.brakeDiscMats);
      this.scene.add(wg);
      this.wheelGroups.push(wg);
    }

    this.visualRoot = truckRoot;
    this.chassisGroup.add(truckRoot);
    this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);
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
      m.emissiveIntensity = braking ? 3.5 : (this.isNightMode ? 0.95 : 0.35);
    }
    for (const m of this.reverseLights) {
      m.emissiveIntensity = reversing ? 2.8 : 0.0;
    }
  }

  beginPhysicsStep() {
    if (this.chassisBody) {
      this.preStepVel.copy(this.chassisBody.velocity);
    } else {
      this.preStepVel.set(0, 0, 0);
    }
    this.deformedThisStep = false;
  }

  checkPostStepImpact(dt) {
    if (this.deformedThisStep || !this.chassisBody || !this.chassisGroup) return;
    // Safety net: if a high-speed wall/terrain slam occurred while already in contact
    // (so Cannon-es skipped first-contact collide event), detect the sudden shock impulse!
    const v = this.chassisBody.velocity;
    const pre = this.preStepVel;
    // Subtract expected freefall gravity delta on Y so jumps/drops don't false-trigger
    const dvx = v.x - pre.x;
    const dvy = v.y - (pre.y - 16.8 * dt);
    const dvz = v.z - pre.z;
    const dvMag = Math.hypot(dvx, dvy, dvz);
    // Max possible braking in a single frame is ~0.7 m/s; >8.5 m/s instantaneous delta-V is always a hard crash!
    if (dvMag < 8.5) return;

    const now = performance.now();
    if (now - this.lastImpactTime < 55 && dvMag <= this.lastImpactSpeed * 1.15) return;
    this.lastImpactTime = now;
    this.lastImpactSpeed = dvMag;
    this.deformedThisStep = true;

    // World normal points along impulse direction (from wall INTO chassis)
    const worldNormal = new THREE.Vector3(dvx, dvy, dvz).normalize();

    // Sync visual transform to exact physics body before computing contact point on chassis skin
    const bp = this.chassisBody.position;
    const bq = this.chassisBody.quaternion;
    this.chassisGroup.position.set(bp.x, bp.y, bp.z);
    this.chassisGroup.quaternion.set(bq.x, bq.y, bq.z, bq.w);
    this.chassisGroup.updateMatrixWorld(true);

    const invChassis = this.chassisGroup.matrixWorld.clone().invert();
    const localNormal = worldNormal.clone().transformDirection(invChassis).normalize();
    const [hx, hy, hz] = this.spec.chassisHalfExtents;
    // Contact point is on the outer chassis face opposite the inward normal
    const localPt = new THREE.Vector3(
      -localNormal.x * hx,
      Math.max(-hy * 0.4, Math.min(hy * 1.1, -localNormal.y * hy)),
      -localNormal.z * hz
    );
    const worldPt = localPt.applyMatrix4(this.chassisGroup.matrixWorld);

    const strength = Math.min(1.0, (dvMag - 2.0) / 18.0);
    this.deformAtWorldPoint(worldPt, worldNormal, strength, dvMag);
    if (this.onCollideCallback) {
      this.onCollideCallback(worldPt, strength, dvMag);
    }
  }

  applyExternalImpact(worldPt, worldNormal, effectiveSpeed) {
    if (!this.chassisBody || !this.chassisGroup || effectiveSpeed < 2.6) return;
    const now = performance.now();
    if (now - this.lastImpactTime < 55 && effectiveSpeed <= this.lastImpactSpeed * 1.15) return;
    this.lastImpactTime = now;
    this.lastImpactSpeed = effectiveSpeed;
    this.deformedThisStep = true;

    const strength = Math.min(1.0, (effectiveSpeed - 2.0) / 18.0);
    this.deformAtWorldPoint(worldPt, worldNormal, strength, effectiveSpeed);
    if (this.onCollideCallback) {
      this.onCollideCallback(worldPt, strength, effectiveSpeed);
    }
  }

  handleCollision(event) {
    const now = performance.now();
    const contact = event.contact;
    if (!contact || !this.chassisBody) return;

    const isBi = contact.bi === this.chassisBody;
    const otherBody = isBi ? contact.bj : contact.bi;
    const worldPt = new THREE.Vector3();
    const worldNormal = new THREE.Vector3(contact.ni.x, contact.ni.y, contact.ni.z);
    if (isBi) {
      worldPt.set(
        this.chassisBody.position.x + contact.ri.x,
        this.chassisBody.position.y + contact.ri.y,
        this.chassisBody.position.z + contact.ri.z
      );
      worldNormal.negate();
    } else {
      worldPt.set(
        this.chassisBody.position.x + contact.rj.x,
        this.chassisBody.position.y + contact.rj.y,
        this.chassisBody.position.z + contact.rj.z
      );
    }

    // Combine Cannon-es contact normal velocity with pre-step approach velocity along inward normal
    // so multi-substep high-speed impacts (120-240 km/h) never under-report crash energy!
    const normalVel = Math.abs(contact.getImpactVelocityAlongNormal());
    const otherVx = otherBody ? otherBody.velocity.x : 0;
    const otherVy = otherBody ? otherBody.velocity.y : 0;
    const otherVz = otherBody ? otherBody.velocity.z : 0;
    const relVx = this.preStepVel.x - otherVx;
    const relVy = this.preStepVel.y - otherVy;
    const relVz = this.preStepVel.z - otherVz;
    const preStepApproach = Math.max(
      0,
      -(relVx * worldNormal.x + relVy * worldNormal.y + relVz * worldNormal.z)
    );
    const impactSpeed = Math.max(normalVel, preStepApproach);
    if (impactSpeed < 3.0) return;

    // REALISTIC MASS-WEIGHTED IMPACT ENERGY:
    // Hitting a lightweight barrel (24 kg) or wooden crate (42 kg) will NOT break the engine!
    const otherMass = otherBody ? otherBody.mass : 0;
    const massFactor =
      otherMass <= 0
        ? 1.0 // Static concrete/brick wall, hangar, guardrail, pillar, terrain
        : Math.min(1.0, otherMass / (otherMass + this.spec.mass * 0.48));

    const effectiveSpeed = impactSpeed * massFactor;
    if (effectiveSpeed < 2.4) {
      // Lightweight prop hit (e.g. barrel): tiny metallic thud & sparks only, NO engine/body break
      // and do NOT arm cooldown so smashing a barrel right in front of a wall still crushes on the wall!
      if (impactSpeed > 7.0 && now - this.lastImpactTime > 80 && this.onCollideCallback) {
        this.onCollideCallback(worldPt, 0.12, impactSpeed);
      }
      return;
    }

    // Strength-aware cooldown: never let an earlier low-speed corner contact in the same frame
    // block a massive high-speed frontal wall contact in the next contact point or substep!
    if (now - this.lastImpactTime < 55 && effectiveSpeed <= this.lastImpactSpeed * 1.15) {
      return;
    }

    this.lastImpactTime = now;
    this.lastImpactSpeed = effectiveSpeed;
    this.deformedThisStep = true;

    const strength = Math.min(1.0, (effectiveSpeed - 2.0) / 18.0);
    this.deformAtWorldPoint(worldPt, worldNormal, strength, effectiveSpeed);

    if (this.onCollideCallback) {
      this.onCollideCallback(worldPt, strength, effectiveSpeed);
    }
  }

  deformAtWorldPoint(worldPoint, worldNormal, strength, effectiveSpeed) {
    if (!this.chassisGroup) return;

    // CRITICAL FIX: During world.step(), chassisGroup still holds the PREVIOUS frame's interpolated position.
    // At 150-240 km/h, chassisBody moves 1-2.5 meters ahead inside physics substeps!
    // Sync chassisGroup to the exact live physics body transform BEFORE transforming worldPoint to local space!
    if (this.chassisBody) {
      const bp = this.chassisBody.position;
      const bq = this.chassisBody.quaternion;
      this.chassisGroup.position.set(bp.x, bp.y, bp.z);
      this.chassisGroup.quaternion.set(bq.x, bq.y, bq.z, bq.w);
    }
    this.chassisGroup.updateMatrixWorld(true);

    const localImpact = this.chassisGroup.worldToLocal(worldPoint.clone());

    // Clamp deep high-speed penetration points onto the vehicle's actual outer body extents
    // so extreme-speed crashes always center the crumple zone squarely on the sheet metal!
    const [hx, hy, hz] = this.spec.chassisHalfExtents;
    localImpact.x = Math.max(-hx * 1.06, Math.min(hx * 1.06, localImpact.x));
    localImpact.y = Math.max(-hy * 0.85, Math.min(hy * 1.55, localImpact.y));
    localImpact.z = Math.max(-hz * 1.04, Math.min(hz * 1.04, localImpact.z));

    // Progressive zone damage (boosted on high-speed impacts for unmistakable BeamNG crumpling)
    const addDmg = strength * 0.52;
    if (localImpact.z < -0.95) {
      this.damage.front = Math.min(1, this.damage.front + addDmg * 1.15);
      // Engine & radiator only take damage from genuinely solid impacts (effectiveSpeed >= 6.5 m/s)
      if (effectiveSpeed >= 6.5) {
        const engHit = Math.min(0.48, ((effectiveSpeed - 6.0) / 24.0) * 0.68);
        this.damage.engine = Math.min(1, this.damage.engine + engHit);
        this.damage.radiator = Math.min(1, this.damage.radiator + engHit * 1.15);
        if (effectiveSpeed > 13.0) {
          this.damage.gearbox = Math.min(1, this.damage.gearbox + engHit * 0.75);
        }
      }
      // Shatter left/right headlight individually on front corner impacts
      if (strength > 0.3) {
        if (localImpact.x <= 0.15) this.headlightsBroken[0] = true;
        if (localImpact.x >= -0.15) this.headlightsBroken[1] = true;
        this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);
      }
    } else if (localImpact.z > 0.95) {
      this.damage.rear = Math.min(1, this.damage.rear + addDmg * 1.1);
      if (effectiveSpeed >= 12.0) {
        this.damage.gearbox = Math.min(1, this.damage.gearbox + strength * 0.35);
      }
    } else if (localImpact.x < -0.45) {
      this.damage.left = Math.min(1, this.damage.left + addDmg);
      if (effectiveSpeed >= 11.0) {
        this.damage.engine = Math.min(1, this.damage.engine + strength * 0.18);
      }
    } else if (localImpact.x > 0.45) {
      this.damage.right = Math.min(1, this.damage.right + addDmg);
      if (effectiveSpeed >= 11.0) {
        this.damage.engine = Math.min(1, this.damage.engine + strength * 0.18);
      }
    }
    if (localImpact.y > 0.55) {
      this.damage.roof = Math.min(1, this.damage.roof + addDmg * 1.1);
    }

    this.damage.total = Math.min(
      1,
      this.damage.front * 0.32 +
        this.damage.rear * 0.2 +
        this.damage.left * 0.18 +
        this.damage.right * 0.18 +
        this.damage.roof * 0.12
    );

    // Only subtly buckle hood on genuinely heavy frontal collision (never pops up on mild wall touch!)
    if (this.hoodMesh && this.hoodMesh.parent === this.visualRoot && this.damage.front > 0.52) {
      const buckle = Math.min(0.11, (this.damage.front - 0.52) * 0.24);
      this.hoodMesh.rotation.x = 0.04 - buckle;
    }

    // Swing doors slightly ajar on side hits
    if (this.doorMeshes.left && this.doorMeshes.left.parent === this.visualRoot && this.damage.left > 0.28) {
      this.doorMeshes.left.rotation.y = Math.min(0.42, (this.damage.left - 0.25) * 0.7);
    }
    if (this.doorMeshes.right && this.doorMeshes.right.parent === this.visualRoot && this.damage.right > 0.28) {
      this.doorMeshes.right.rotation.y = -Math.min(0.42, (this.damage.right - 0.25) * 0.7);
    }

    // Wheel camber bend, softened strut, and flat/blown tire on heavy corner hit
    for (let i = 0; i < 4; i++) {
      const [wx, wy, wz] = this.spec.wheelPositions[i];
      const distW = Math.hypot(localImpact.x - wx, localImpact.z - wz);
      if (distW < 1.2 && strength > 0.26) {
        const sign = wx < 0 ? 1 : -1;
        this.wheelCamberDamage[i] = Math.max(
          -0.44,
          Math.min(0.44, this.wheelCamberDamage[i] + sign * strength * 0.24)
        );
        if (i < 2) {
          this.wheelBentSteer = Math.max(-0.16, Math.min(0.16, this.wheelBentSteer + sign * strength * 0.06));
        }
        if (this.vehicle && this.vehicle.wheelInfos[i]) {
          this.vehicle.wheelInfos[i].suspensionStiffness = Math.max(
            14,
            this.vehicle.wheelInfos[i].suspensionStiffness * (1 - strength * 0.18)
          );
        }
        // Burst tire on severe wheel-corner impact
        if (strength > 0.52 && !this.wheelBurst[i]) {
          this.wheelBurst[i] = true;
          if (this.vehicle && this.vehicle.wheelInfos[i]) {
            this.vehicle.wheelInfos[i].radius = this.spec.wheelRadius * 0.82;
          }
          const wg = this.wheelGroups[i];
          if (wg) {
            const tireMesh = wg.getObjectByName('tire_rubber');
            if (tireMesh) tireMesh.scale.set(1.08, 0.84, 0.84);
          }
        }
      }
    }

    // Crack windshield when front/roof hit hard
    if (this.windshieldMesh && (this.damage.front > 0.30 || this.damage.roof > 0.24)) {
      this.windshieldMesh.material = this.crackedGlassMat;
    }

    // Ultra-fast scalar chassis-space BeamNG 3D mesh crumpling (25x faster on 50k+ vertex GLB meshes like Ferrari!)
    const isGlbCar = this.spec.id === 'ferrari' || this.spec.id === 'drift' || this.spec.id === 'truck';
    const highSpeedBoost = Math.min(1.48, 1.0 + Math.max(0, effectiveSpeed - 18.0) / 36.0);
    const radius = (isGlbCar ? 1.15 + strength * 1.25 : 0.88 + strength * 0.96) * highSpeedBoost;
    const radiusSq = radius * radius;
    const maxPush = (isGlbCar ? 0.38 + strength * 0.80 : 0.24 + strength * 0.56) * highSpeedBoost;
    const falloffPow = isGlbCar ? 1.25 : 1.55;

    const invChassisMatrix = this.chassisGroup.matrixWorld.clone().invert();
    const localNormal = worldNormal
      .clone()
      .transformDirection(invChassisMatrix)
      .normalize();
    const lnx = localNormal.x;
    const lny = localNormal.y;
    const lnz = localNormal.z;
    const impX = localImpact.x;
    const impY = localImpact.y;
    const impZ = localImpact.z;

    const toChassis = new THREE.Matrix4();
    const toMesh = new THREE.Matrix4();

    for (const entry of this.deformableMeshes) {
      const mesh = entry.mesh;
      if (!mesh.visible || !mesh.parent) continue;

      toChassis.multiplyMatrices(invChassisMatrix, mesh.matrixWorld);
      toMesh.copy(toChassis).invert();
      const tc = toChassis.elements;
      const tm = toMesh.elements;

      const posAttr = mesh.geometry.attributes.position;
      const colorAttr = entry.hasVertexColors ? mesh.geometry.attributes.color : null;
      const cArr = colorAttr ? colorAttr.array : null;
      const arr = posAttr.array;
      const orig = entry.origPos;
      const maxDef = entry.maxDeform;
      const count = posAttr.count;
      let modified = false;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const ax = arr[ix];
        const ay = arr[ix + 1];
        const az = arr[ix + 2];

        // Inlined chassis-space transform (zero object allocations!)
        const vx = tc[0] * ax + tc[4] * ay + tc[8] * az + tc[12];
        const dxImp = vx - impX;
        if (dxImp > radius || dxImp < -radius) continue;

        const vy = tc[1] * ax + tc[5] * ay + tc[9] * az + tc[13];
        const dyImp = vy - impY;
        if (dyImp > radius || dyImp < -radius) continue;

        const vz = tc[2] * ax + tc[6] * ay + tc[10] * az + tc[14];
        const dzImp = vz - impZ;
        if (dzImp > radius || dzImp < -radius) continue;

        const dSq = dxImp * dxImp + dyImp * dyImp + dzImp * dzImp;
        if (dSq >= radiusSq) continue;

        const d = Math.sqrt(dSq);
        const falloff = Math.pow(1 - d / radius, falloffPow);

        // Blend impact normal with deep inward collapse + subtle hood/fender buckle
        let px = -vx * 0.48 + lnx * 0.88;
        let py = -vy * 0.18 + (vz < -0.6 ? 0.14 : 0.05) + lny * 0.88;
        let pz = -vz * 0.56 + lnz * 0.88;
        const pLenSq = px * px + py * py + pz * pz;
        if (pLenSq < 0.001) {
          px = 0;
          py = 0.25;
          pz = 0.6;
        } else {
          const invLen = 1 / Math.sqrt(pLenSq);
          px *= invLen;
          py *= invLen;
          pz *= invLen;
        }

        const ox = orig[ix];
        const oy = orig[ix + 1];
        const oz = orig[ix + 2];
        const ocx = tc[0] * ox + tc[4] * oy + tc[8] * oz + tc[12];
        const ocy = tc[1] * ox + tc[5] * oy + tc[9] * oz + tc[13];
        const ocz = tc[2] * ox + tc[6] * oy + tc[10] * oz + tc[14];

        const crinkle =
          Math.sin(ocx * 15.5 + ocz * 11.8) * 0.34 +
          Math.cos(ocy * 18.2 - ocx * 8.6) * 0.22 +
          Math.sin(ocz * 23.0 + ocy * 13.0) * 0.14;
        const push = falloff * maxPush * (1 + crinkle);

        let nvx = vx + px * push;
        let nvy = vy + py * push;
        let nvz = vz + pz * push;

        const dx = nvx - ocx;
        const dy = nvy - ocy;
        const dz = nvz - ocz;
        const disp = Math.hypot(dx, dy, dz);
        let finalDisp = disp;
        if (disp > maxDef) {
          const scale = maxDef / disp;
          nvx = ocx + dx * scale;
          nvy = ocy + dy * scale;
          nvz = ocz + dz * scale;
          finalDisp = maxDef;
        }

        // Transform back to mesh-local space
        arr[ix] = tm[0] * nvx + tm[4] * nvy + tm[8] * nvz + tm[12];
        arr[ix + 1] = tm[1] * nvx + tm[5] * nvy + tm[9] * nvz + tm[13];
        arr[ix + 2] = tm[2] * nvx + tm[6] * nvy + tm[10] * nvz + tm[14];

        // Localized bare-metal paint scrape right at the crushed crease!
        if (cArr && finalDisp > 0.035) {
          const scrape = Math.min(0.80, (finalDisp - 0.035) * 1.45);
          const shade = 1.0 - scrape;
          if (shade < cArr[ix]) {
            cArr[ix] = Math.max(0.22, shade);
            cArr[ix + 1] = Math.max(0.22, shade * 0.96);
            cArr[ix + 2] = Math.max(0.25, shade * 0.98);
          }
        }
        modified = true;
      }

      if (modified) {
        posAttr.needsUpdate = true;
        if (colorAttr) colorAttr.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
        entry.dents = Math.min(1, entry.dents + strength * 0.45);
        if (entry.origColorHex !== null && mesh.material && mesh.material.color) {
          const c = new THREE.Color(entry.origColorHex);
          c.multiplyScalar(1 - entry.dents * 0.24);
          mesh.material.color.copy(c);
          if (mesh.material.roughness !== undefined) {
            mesh.material.roughness = Math.min(0.85, 0.22 + entry.dents * 0.48);
          }
        }
      }
    }

    // Spawn flying painted body & carbon splinter chunks on medium/hard GLB impacts (Ferrari, Drift GT, Truck!)
    if (isGlbCar && strength > 0.22) {
      this.spawnCrashSplinters(worldPoint, worldNormal, strength);
    }

    // Detach bumpers / hood / doors / fenders / spoiler into flying rigid-body debris!
    for (const part of this.detachableParts) {
      if (part.detached) continue;
      const zoneDmg = this.damage[part.zone] || 0;
      if (zoneDmg >= part.threshold && strength > 0.28) {
        this.detachPart(part, strength);
      }
    }
  }

  spawnCrashSplinters(worldPoint, worldNormal, strength) {
    // Keep total flying rigid debris capped for 60 FPS on mobile
    if (this.detachedDebris.length >= 26) return;
    const count = Math.min(6, Math.floor(2 + strength * 4));
    for (let i = 0; i < count; i++) {
      const isCarbon = i % 3 === 0;
      const sx = 0.14 + Math.random() * 0.26;
      const sy = 0.03 + Math.random() * 0.05;
      const sz = 0.12 + Math.random() * 0.24;
      const mat = new THREE.MeshStandardMaterial({
        color: isCarbon ? 0x1a1e26 : this.spec.bodyColor,
        metalness: isCarbon ? 0.35 : 0.65,
        roughness: isCarbon ? 0.6 : 0.28,
      });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      const px = worldPoint.x + (Math.random() - 0.5) * 0.5;
      const py = Math.max(0.25, worldPoint.y + Math.random() * 0.45);
      const pz = worldPoint.z + (Math.random() - 0.5) * 0.5;
      mesh.position.set(px, py, pz);
      mesh.castShadow = false;
      this.scene.add(mesh);

      const body = new CANNON.Body({
        mass: 4.5,
        material: this.chassisMaterial,
        linearDamping: 0.15,
        angularDamping: 0.18,
      });
      body.addShape(new CANNON.Box(new CANNON.Vec3(sx * 0.5, sy * 0.5, sz * 0.5)));
      body.position.set(px, py, pz);
      body.velocity.set(
        this.chassisBody.velocity.x * 0.5 + worldNormal.x * (3 + strength * 5) + (Math.random() - 0.5) * 6,
        2.5 + strength * 5.2 + Math.random() * 2.5,
        this.chassisBody.velocity.z * 0.5 + worldNormal.z * (3 + strength * 5) + (Math.random() - 0.5) * 6
      );
      body.angularVelocity.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14
      );
      this.world.addBody(body);
      this.detachedDebris.push({ mesh, body, isSplinter: true });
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
      linearDamping: 0.18,
      angularDamping: 0.22,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    body.position.set(worldPos.x, worldPos.y, worldPos.z);
    body.quaternion.set(worldQuat.x, worldQuat.y, worldQuat.z, worldQuat.w);

    body.velocity.set(
      this.chassisBody.velocity.x * 0.72 + (Math.random() - 0.5) * 6.5 * strength,
      Math.abs(this.chassisBody.velocity.y) + 3.0 + strength * 4.8,
      this.chassisBody.velocity.z * 0.72 + (Math.random() - 0.5) * 6.5 * strength
    );
    body.angularVelocity.set(
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9,
      (Math.random() - 0.5) * 9
    );

    this.world.addBody(body);
    this.detachedDebris.push({ mesh, body, isSplinter: false });
  }

  repair(keepPosition = true) {
    for (const entry of this.deformableMeshes) {
      const posAttr = entry.mesh.geometry.attributes.position;
      posAttr.array.set(entry.origPos);
      posAttr.needsUpdate = true;
      if (entry.hasVertexColors && entry.mesh.geometry.attributes.color) {
        entry.mesh.geometry.attributes.color.array.fill(1.0);
        entry.mesh.geometry.attributes.color.needsUpdate = true;
      }
      entry.mesh.geometry.computeVertexNormals();
      entry.dents = 0;
      if (entry.origColorHex !== null && entry.mesh.material && entry.mesh.material.color) {
        entry.mesh.material.color.setHex(entry.origColorHex);
        if (entry.mesh.material.roughness !== undefined) {
          entry.mesh.material.roughness = 0.24;
        }
      }
    }

    for (const part of this.detachableParts) {
      if (part.detached) {
        this.scene.remove(part.mesh);
        part.origParent.add(part.mesh);
        part.detached = false;
      }
      part.mesh.position.copy(part.origPos);
      part.mesh.quaternion.copy(part.origQuat);
    }
    for (const d of this.detachedDebris) {
      if (d.isSplinter) {
        this.scene.remove(d.mesh);
        d.mesh.geometry?.dispose();
        d.mesh.material?.dispose();
      }
      this.world.removeBody(d.body);
    }
    this.detachedDebris = [];

    // Restore blown tires & radii
    for (let i = 0; i < 4; i++) {
      if (this.vehicle && this.vehicle.wheelInfos[i]) {
        this.vehicle.wheelInfos[i].radius = this.spec.wheelRadius;
      }
      const wg = this.wheelGroups[i];
      if (wg) {
        const tireMesh = wg.getObjectByName('tire_rubber');
        if (tireMesh) tireMesh.scale.set(1, 1, 1);
      }
    }

    if (this.windshieldMesh && this.intactGlassMat) {
      this.windshieldMesh.material = this.intactGlassMat;
    }

    this.resetDamageState();
    this.setSuspensionTuning(this.stiffnessScale, this.heightOffset);
    this.setBrakeHeat(0);
    this.setHeadlightsEnabled(this.headlightsEnabled, this.isNightMode);

    if (keepPosition && this.chassisBody) {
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
      this.chassisBody.interpolatedPosition.copy(this.chassisBody.position);
      this.chassisBody.interpolatedQuaternion.copy(this.chassisBody.quaternion);
    }
  }

  syncVisuals() {
    if (!this.chassisBody || !this.chassisGroup || !this.vehicle) return;

    // Use Cannon-es interpolated chassis transform to eliminate all high-speed visual jitter!
    const ip = this.chassisBody.interpolatedPosition;
    const iq = this.chassisBody.interpolatedQuaternion;
    this.chassisGroup.position.set(ip.x, ip.y, ip.z);
    this.chassisGroup.quaternion.set(iq.x, iq.y, iq.z, iq.w);

    const chassisPos = this.chassisGroup.position;
    const chassisQuat = this.chassisGroup.quaternion;
    const wheelQuat = new THREE.Quaternion();
    const camberQuat = new THREE.Quaternion();
    const zAxis = new THREE.Vector3(0, 0, 1);
    const interpDelta = new THREE.Vector3(
      ip.x - this.chassisBody.position.x,
      ip.y - this.chassisBody.position.y,
      ip.z - this.chassisBody.position.z
    );

    const alignBetween = (mesh, a, b) => {
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = Math.max(0.08, a.distanceTo(b));
      mesh.position.copy(mid);
      mesh.scale.set(1, len, 1);
      mesh.lookAt(b);
      mesh.rotateX(Math.PI / 2);
    };

    for (let i = 0; i < this.vehicle.wheelInfos.length; i++) {
      this.vehicle.updateWheelTransform(i);
      const t = this.vehicle.wheelInfos[i].worldTransform;
      const wxPos = t.position.x + interpDelta.x;
      const wyPos = t.position.y + interpDelta.y;
      const wzPos = t.position.z + interpDelta.z;

      const wg = this.wheelGroups[i];
      if (wg) {
        wg.position.set(wxPos, wyPos, wzPos);
        wheelQuat.set(t.quaternion.x, t.quaternion.y, t.quaternion.z, t.quaternion.w);
        const wobble = this.wheelBurst[i] ? Math.sin(performance.now() * 0.025 + i) * 0.14 : 0;
        const totalCamber = this.wheelCamberDamage[i] + wobble;
        if (Math.abs(totalCamber) > 0.005) {
          camberQuat.setFromAxisAngle(zAxis, totalCamber);
          wheelQuat.multiply(camberQuat);
        }
        wg.quaternion.copy(wheelQuat);
      }

      // Sync realistic 3D helical coil spring, shock damper, chrome piston rod, A-arms & brake caliper!
      const rig = this.suspensionRigs[i];
      if (rig) {
        const [wx, wy, wz] = this.spec.wheelPositions[i];
        const sideSign = wx < 0 ? -1 : 1;

        const topMount = new THREE.Vector3(wx * 0.8, wy + 0.24, wz)
          .applyQuaternion(chassisQuat)
          .add(chassisPos);
        const hubWorld = new THREE.Vector3(wxPos, wyPos, wzPos);
        const knuckleIn = new THREE.Vector3(wx - sideSign * 0.14, wy, wz)
          .applyQuaternion(chassisQuat)
          .add(chassisPos);
        // Blend hub height into knuckle
        const knuckleWorld = hubWorld.clone().add(
          new THREE.Vector3(-sideSign * 0.13, 0.04, 0).applyQuaternion(chassisQuat)
        );

        // 1. Compressing helical coilover spring between top tower & knuckle
        alignBetween(rig.coil, topMount, knuckleWorld);

        // 2. Telescoping shock damper body (lower half) + chrome piston rod (upper half)
        const midStrut = topMount.clone().lerp(knuckleWorld, 0.55);
        alignBetween(rig.upperPiston, topMount, midStrut);
        alignBetween(rig.lowerDamper, midStrut, knuckleWorld);

        // 3. Lower & upper tubular A-arm wishbone links from chassis subframe to wheel knuckle
        const lowerSubframe = new THREE.Vector3(sideSign * 0.34, wy - 0.12, wz)
          .applyQuaternion(chassisQuat)
          .add(chassisPos);
        const upperSubframe = new THREE.Vector3(sideSign * 0.42, wy + 0.1, wz)
          .applyQuaternion(chassisQuat)
          .add(chassisPos);
        const lowerKnuckle = hubWorld.clone().add(
          new THREE.Vector3(-sideSign * 0.1, -0.09, 0).applyQuaternion(chassisQuat)
        );
        const upperKnuckle = hubWorld.clone().add(
          new THREE.Vector3(-sideSign * 0.1, 0.1, 0).applyQuaternion(chassisQuat)
        );
        alignBetween(rig.lowerArm, lowerSubframe, lowerKnuckle);
        alignBetween(rig.upperArm, upperSubframe, upperKnuckle);

        // 4. Red brake caliper hovering cleanly over the brake rotor
        if (rig.caliper) {
          const calOffset = new THREE.Vector3(-sideSign * 0.04, 0.08, -0.14).applyQuaternion(chassisQuat);
          rig.caliper.position.copy(hubWorld).add(calOffset);
          rig.caliper.quaternion.copy(chassisQuat);
        }
      }
    }

    // Sync detached flying debris meshes
    for (const d of this.detachedDebris) {
      d.mesh.position.copy(d.body.interpolatedPosition);
      d.mesh.quaternion.copy(d.body.interpolatedQuaternion);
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
