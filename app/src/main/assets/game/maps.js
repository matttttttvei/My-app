import * as THREE from 'three';
import * as CANNON from 'cannon-es';

const TEX_BASE = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/textures/';

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d3138';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle aggregate grain
  for (let i = 0; i < 18000; i++) {
    const x = (Math.random() * 512) | 0;
    const y = (Math.random() * 512) | 0;
    const shade = 34 + ((Math.random() * 34) | 0);
    ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // GridMap proving-ground subtle lines
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, 510, 510);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(60, 60);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHazardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#18181b';
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 280, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRunwayStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#262a31';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 8000; i++) {
    const shade = 30 + ((Math.random() * 26) | 0);
    ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 4})`;
    ctx.fillRect((Math.random() * 512) | 0, (Math.random() * 512) | 0, 2, 2);
  }

  // Outer white road borders
  ctx.fillStyle = '#e5e7eb';
  ctx.fillRect(14, 0, 12, 512);
  ctx.fillRect(486, 0, 12, 512);

  // Dashed amber centerline
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(250, 32, 12, 180);
  ctx.fillRect(250, 290, 12, 180);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 24);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class MapBuilder {
  constructor(scene, world, groundMaterial, defaultMaterial) {
    this.scene = scene;
    this.world = world;
    this.groundMaterial = groundMaterial;
    this.defaultMaterial = defaultMaterial;
    this.texLoader = new THREE.TextureLoader();
    this.texLoader.setCrossOrigin('anonymous');

    this.mapObjects = [];
    this.mapBodies = [];
    this.dynamicPairs = []; // { mesh, body }
    this.movingObstacles = []; // { mesh, body, update(t) }
  }

  clear() {
    for (const obj of this.mapObjects) {
      this.scene.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
    }
    for (const body of this.mapBodies) {
      this.world.removeBody(body);
    }
    this.mapObjects = [];
    this.mapBodies = [];
    this.dynamicPairs = [];
    this.movingObstacles = [];
  }

  addStaticBox(w, h, d, x, y, z, rx, ry, rz, material) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.mapObjects.push(mesh);

    const shape = new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2));
    const body = new CANNON.Body({ mass: 0, material: this.groundMaterial });
    body.addShape(shape);
    body.position.set(x, y, z);
    body.quaternion.setFromEuler(rx, ry, rz);
    this.world.addBody(body);
    this.mapBodies.push(body);
    return { mesh, body };
  }

  addDynamicBox(w, h, d, x, y, z, mass, material) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.mapObjects.push(mesh);

    const body = new CANNON.Body({
      mass,
      material: this.defaultMaterial,
      linearDamping: 0.15,
      angularDamping: 0.25,
    });
    body.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    body.position.set(x, y, z);
    this.world.addBody(body);
    this.mapBodies.push(body);
    this.dynamicPairs.push({ mesh, body });
    return { mesh, body };
  }

  addDynamicBarrel(radius, height, x, y, z, material) {
    const geo = new THREE.CylinderGeometry(radius, radius, height, 14);
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.mapObjects.push(mesh);

    const body = new CANNON.Body({
      mass: 24,
      material: this.defaultMaterial,
      linearDamping: 0.18,
      angularDamping: 0.22,
    });
    body.addShape(new CANNON.Cylinder(radius, radius, height, 10));
    body.position.set(x, y, z);
    this.world.addBody(body);
    this.mapBodies.push(body);
    this.dynamicPairs.push({ mesh, body });
    return { mesh, body };
  }

  build(mapId) {
    this.clear();
    if (mapId === 'canyon') {
      return this.buildCanyonMap();
    }
    return this.buildProvingGrounds();
  }

  buildProvingGrounds() {
    const asphaltTex = createAsphaltTexture();
    const runwayTex = createRunwayStripeTexture();
    const hazardTex = createHazardTexture();

    // Load real PBR brick & grass textures from mrdoob/three.js repo
    const brickTex = this.texLoader.load(TEX_BASE + 'brick_diffuse.jpg');
    brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;
    brickTex.repeat.set(4, 2);
    brickTex.colorSpace = THREE.SRGBColorSpace;

    const brickRough = this.texLoader.load(TEX_BASE + 'brick_roughness.jpg');
    brickRough.wrapS = brickRough.wrapT = THREE.RepeatWrapping;
    brickRough.repeat.set(4, 2);

    const grassTex = this.texLoader.load(TEX_BASE + 'terrain/grasslight-big.jpg');
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(36, 36);
    grassTex.colorSpace = THREE.SRGBColorSpace;

    // Ground plane
    const groundGeo = new THREE.PlaneGeometry(520, 520);
    const groundMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.88,
      metalness: 0.05,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    this.scene.add(groundMesh);
    this.mapObjects.push(groundMesh);

    const groundBody = new CANNON.Body({ mass: 0, material: this.groundMaterial });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);
    this.mapBodies.push(groundBody);

    // Outer grass apron around the proving ground
    const apronGeo = new THREE.RingGeometry(240, 620, 48);
    const apronMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      color: 0x8ea67b,
      roughness: 0.95,
    });
    const apronMesh = new THREE.Mesh(apronGeo, apronMat);
    apronMesh.rotation.x = -Math.PI / 2;
    apronMesh.position.y = -0.04;
    apronMesh.receiveShadow = true;
    this.scene.add(apronMesh);
    this.mapObjects.push(apronMesh);

    // Main crash-test runway strip
    const runwayGeo = new THREE.PlaneGeometry(16, 280);
    const runwayMat = new THREE.MeshStandardMaterial({
      map: runwayTex,
      roughness: 0.8,
      metalness: 0.08,
    });
    const runwayMesh = new THREE.Mesh(runwayGeo, runwayMat);
    runwayMesh.rotation.x = -Math.PI / 2;
    runwayMesh.position.set(0, 0.02, -95);
    runwayMesh.receiveShadow = true;
    this.scene.add(runwayMesh);
    this.mapObjects.push(runwayMesh);

    const concreteMat = new THREE.MeshStandardMaterial({
      color: 0x9ca3af,
      roughness: 0.85,
      metalness: 0.05,
    });
    const brickWallMat = new THREE.MeshStandardMaterial({
      map: brickTex,
      roughnessMap: brickRough,
      roughness: 0.9,
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.55,
      metalness: 0.15,
    });
    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.48,
      metalness: 0.35,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.38,
      metalness: 0.65,
    });
    const barrelRedMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.35,
      metalness: 0.55,
    });
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.85,
      metalness: 0.05,
    });

    // 1. Massive head-on Crash-Test Concrete & Brick Wall at z = -128
    this.addStaticBox(22, 5.5, 3.2, 0, 2.75, -128, 0, 0, 0, brickWallMat);
    this.addStaticBox(22.2, 1.1, 3.4, 0, 0.55, -128, 0, 0, 0, hazardMat);

    // 2. Suspension Washboard / Speed-Bump Gauntlet (left lane x = -20)
    for (let i = 0; i < 14; i++) {
      const zPos = -18 - i * 4.2;
      const sideOffset = (i % 2 === 0) ? -2.2 : 2.2;
      // Alternating staggered bumps flex FL/FR/RL/RR suspension independently!
      this.addStaticBox(5.2, 0.34, 1.35, -20 + sideOffset, 0.12, zPos, 0, 0, 0, hazardMat);
    }

    // 3. Dual Stunt Launch Ramps (right lane x = +20 and x = +35)
    // Low/Medium jump ramp
    this.addStaticBox(9, 0.6, 13, 20, 1.55, -45, 0.28, 0, 0, rampMat);
    // Landing deck & down-ramp
    this.addStaticBox(10, 0.6, 14, 20, 1.55, -78, -0.22, 0, 0, concreteMat);
    // High mega-jump ramp
    this.addStaticBox(9, 0.6, 16, 36, 2.8, -56, 0.38, 0, 0, steelMat);

    // 4. Side/Pole Impact Columns (classic BeamNG steel pole test along x = -38)
    for (let i = 0; i < 5; i++) {
      const zPos = -24 - i * 18;
      this.addStaticBox(0.95, 5.0, 0.95, -38, 2.5, zPos, 0, 0, 0, hazardMat);
    }

    // 5. Destructible Physics Barrel Pyramids right along runway sides & test zone
    const pyramidZ = -48;
    for (let row = 0; row < 3; row++) {
      const count = 4 - row;
      for (let c = 0; c < count; c++) {
        const bx = (c - (count - 1) / 2) * 1.1;
        const by = 0.55 + row * 1.05;
        this.addDynamicBarrel(0.45, 1.02, bx, by, pyramidZ, barrelRedMat);
      }
    }

    // Stacked wooden crates to smash at z = -82
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col <= 1; col++) {
        this.addDynamicBox(1.35, 1.35, 1.35, col * 1.45, 0.68 + row * 1.38, -82, 42, crateMat);
      }
    }

    // Jersey concrete barrier row (dynamic, heavy 180 kg each)
    for (let i = -2; i <= 2; i++) {
      this.addDynamicBox(2.4, 1.05, 0.85, i * 2.6, 0.54, -104, 180, concreteMat);
    }

    // 6. Moving Hydraulic Crusher / Sweeper Arm on the side pad (x = +16, z = -108)
    const sweeperGeo = new THREE.BoxGeometry(11, 1.5, 1.4);
    const sweeperMesh = new THREE.Mesh(sweeperGeo, hazardMat);
    sweeperMesh.castShadow = true;
    sweeperMesh.receiveShadow = true;
    this.scene.add(sweeperMesh);
    this.mapObjects.push(sweeperMesh);

    const sweeperBody = new CANNON.Body({
      mass: 0,
      type: CANNON.Body.KINEMATIC,
      material: this.groundMaterial,
    });
    sweeperBody.addShape(new CANNON.Box(new CANNON.Vec3(5.5, 0.75, 0.7)));
    sweeperBody.position.set(22, 0.95, -108);
    this.world.addBody(sweeperBody);
    this.mapBodies.push(sweeperBody);

    this.movingObstacles.push({
      mesh: sweeperMesh,
      body: sweeperBody,
      update: (t) => {
        const angle = t * 1.5;
        sweeperBody.quaternion.setFromEuler(0, angle, 0);
        sweeperBody.angularVelocity.set(0, 1.5, 0);
        sweeperMesh.position.copy(sweeperBody.position);
        sweeperMesh.quaternion.copy(sweeperBody.quaternion);
      },
    });

    // Distant perimeter concrete walls so the player never falls off the edge
    const wallDist = 210;
    this.addStaticBox(wallDist * 2, 4, 3, 0, 2, -wallDist, 0, 0, 0, concreteMat);
    this.addStaticBox(wallDist * 2, 4, 3, 0, 2, wallDist, 0, 0, 0, concreteMat);
    this.addStaticBox(3, 4, wallDist * 2, -wallDist, 2, 0, 0, 0, 0, concreteMat);
    this.addStaticBox(3, 4, wallDist * 2, wallDist, 2, 0, 0, 0, 0, concreteMat);

    // Scenic distant mountain silhouettes around horizon
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.95 });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dist = 290 + (i % 3) * 45;
      const h = 38 + (i % 4) * 22;
      const r = 42 + (i % 3) * 18;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), mtnMat);
      cone.position.set(Math.cos(a) * dist, h / 2 - 2, Math.sin(a) * dist);
      this.scene.add(cone);
      this.mapObjects.push(cone);
    }

    return { spawnPos: new THREE.Vector3(0, 1.4, 8), spawnYaw: 0 };
  }

  buildCanyonMap() {
    const grassTex = this.texLoader.load(TEX_BASE + 'terrain/grasslight-big.jpg');
    grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(22, 22);
    grassTex.colorSpace = THREE.SRGBColorSpace;

    const hazardTex = createHazardTexture();
    const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.92 });

    // Build rolling 3D Cannon.Heightfield terrain for off-road suspension testing
    const sizeX = 56;
    const sizeZ = 56;
    const elementSize = 5.5;
    const matrix = [];

    const heightFn = (wx, wz) => {
      // Keep spawn zone flat around (0, 0)
      const distSpawn = Math.hypot(wx, wz);
      const flatFactor = Math.min(1, Math.max(0, (distSpawn - 14) / 22));
      const hills =
        Math.sin(wx * 0.045) * Math.cos(wz * 0.045) * 4.8 +
        Math.sin(wx * 0.11 + 1.2) * 1.4 +
        Math.cos(wz * 0.09) * 1.6;
      const bowl = Math.max(0, (distSpawn - 110) * 0.25);
      return (hills + bowl) * flatFactor;
    };

    const halfW = ((sizeX - 1) * elementSize) / 2;
    const halfD = ((sizeZ - 1) * elementSize) / 2;

    for (let i = 0; i < sizeX; i++) {
      const col = [];
      for (let j = 0; j < sizeZ; j++) {
        const wx = i * elementSize - halfW;
        const wz = halfD - j * elementSize;
        col.push(heightFn(wx, wz));
      }
      matrix.push(col);
    }

    const hfShape = new CANNON.Heightfield(matrix, { elementSize });
    const hfBody = new CANNON.Body({ mass: 0, material: this.groundMaterial });
    hfBody.addShape(hfShape);
    hfBody.position.set(-halfW, 0, halfD);
    hfBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(hfBody);
    this.mapBodies.push(hfBody);

    // Build matching Three.js BufferGeometry directly from heightfield matrix
    const planeGeo = new THREE.PlaneGeometry(
      (sizeX - 1) * elementSize,
      (sizeZ - 1) * elementSize,
      sizeX - 1,
      sizeZ - 1
    );
    planeGeo.rotateX(-Math.PI / 2);
    const pos = planeGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(0x5b6e49);
    const cMid = new THREE.Color(0x8c7355);
    const cHigh = new THREE.Color(0x6b6f75);
    const tmpColor = new THREE.Color();

    for (let idx = 0; idx < pos.count; idx++) {
      const vx = pos.getX(idx);
      const vz = pos.getZ(idx);
      const h = heightFn(vx, vz);
      pos.setY(idx, h);

      if (h < 1.5) {
        tmpColor.copy(cLow).lerp(cMid, Math.max(0, (h + 2) / 4));
      } else {
        tmpColor.copy(cMid).lerp(cHigh, Math.min(1, (h - 1.5) / 6));
      }
      colors[idx * 3] = tmpColor.r;
      colors[idx * 3 + 1] = tmpColor.g;
      colors[idx * 3 + 2] = tmpColor.b;
    }
    planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    planeGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);
    this.mapObjects.push(terrainMesh);

    // Wooden stunt ramp leading off a ridge
    const rampZ = -34;
    const rampY = heightFn(0, rampZ) + 1.4;
    this.addStaticBox(8, 0.55, 13, 0, rampY, rampZ, 0.3, 0, 0, woodMat);

    // Rock boulders & crash barriers on trail
    const boulderCoords = [
      [-14, -22], [16, -28], [-24, -55], [22, -62], [8, -88], [-18, -94],
    ];
    for (const [bx, bz] of boulderCoords) {
      const by = heightFn(bx, bz) + 1.1;
      this.addStaticBox(2.8, 2.4, 2.6, bx, by, bz, 0.2, bx * 0.3, 0.15, rockMat);
    }

    // Crash wall at bottom of canyon hill
    const wz = -108;
    this.addStaticBox(16, 4.5, 2.5, 0, heightFn(0, wz) + 2.2, wz, 0, 0, 0, hazardMat);

    return { spawnPos: new THREE.Vector3(0, 1.8, 4), spawnYaw: 0 };
  }

  update(timeSeconds) {
    for (const pair of this.dynamicPairs) {
      pair.mesh.position.copy(pair.body.position);
      pair.mesh.quaternion.copy(pair.body.quaternion);
    }
    for (const obs of this.movingObstacles) {
      obs.update(timeSeconds);
    }
  }
}
