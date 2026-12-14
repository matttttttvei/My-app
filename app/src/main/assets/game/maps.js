import * as THREE from './vendor/three.module.min.js';
import * as CANNON from './vendor/cannon-es.js';

const TEX_BASE = './textures/';

function loadPhotoTex(loader, file, repeatX = 1, repeatY = 1, isColor = true) {
  const tex = loader.load(TEX_BASE + file);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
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
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCurbTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 128, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSkyDomeTexture(isNight = false) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  if (isNight) {
    grad.addColorStop(0.0, '#02050d');
    grad.addColorStop(0.26, '#061024');
    grad.addColorStop(0.45, '#0e1e3d');
    grad.addColorStop(0.505, '#192b4c');
    grad.addColorStop(0.54, '#0c1220');
    grad.addColorStop(1.0, '#04060a');
  } else {
    grad.addColorStop(0.0, '#123666');
    grad.addColorStop(0.24, '#2563a8');
    grad.addColorStop(0.43, '#5c9ad6');
    grad.addColorStop(0.495, '#c7def2');
    grad.addColorStop(0.515, '#e8cfa6');
    grad.addColorStop(0.55, '#4c5b48');
    grad.addColorStop(1.0, '#1f2822');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  if (isNight) {
    // Crisp starfield across the night sky dome
    for (let i = 0; i < 420; i++) {
      const sx = (Math.sin(i * 127.1) * 43758.5453) % 1;
      const sy = (Math.sin(i * 311.7) * 43758.5453) % 1;
      const px = Math.abs(sx) * 1024;
      const py = Math.abs(sy) * 238;
      const r = i % 9 === 0 ? 1.7 : 0.9;
      const a = 0.45 + (i % 5) * 0.13;
      ctx.fillStyle = `rgba(235, 244, 255, ${a})`;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing silver moon
    const mx = 290;
    const my = 152;
    const moonGlow = ctx.createRadialGradient(mx, my, 10, mx, my, 95);
    moonGlow.addColorStop(0.0, 'rgba(245, 250, 255, 1.0)');
    moonGlow.addColorStop(0.2, 'rgba(210, 230, 255, 0.8)');
    moonGlow.addColorStop(0.5, 'rgba(110, 160, 230, 0.22)');
    moonGlow.addColorStop(1.0, 'rgba(110, 160, 230, 0.0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(mx - 100, my - 100, 200, 200);
  } else {
    const sunX = 720;
    const sunY = 185;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
    sunGlow.addColorStop(0.0, 'rgba(255, 253, 240, 1.0)');
    sunGlow.addColorStop(0.16, 'rgba(255, 236, 185, 0.85)');
    sunGlow.addColorStop(0.45, 'rgba(255, 200, 130, 0.25)');
    sunGlow.addColorStop(1.0, 'rgba(255, 200, 130, 0.0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(sunX - 140, sunY - 140, 280, 280);

    const drawCloud = (cx, cy, w, h, alpha) => {
      for (let i = 0; i < 7; i++) {
        const ox = (i - 3) * (w * 0.16);
        const oy = Math.sin(i * 1.1) * h * 0.22;
        const r = h * (0.45 + Math.cos((i - 3) * 0.55) * 0.35);
        const cg = ctx.createRadialGradient(cx + ox, cy + oy - r * 0.2, r * 0.1, cx + ox, cy + oy, r);
        cg.addColorStop(0, `rgba(255, 252, 245, ${alpha})`);
        cg.addColorStop(0.65, `rgba(225, 236, 248, ${alpha * 0.65})`);
        cg.addColorStop(1, 'rgba(200, 218, 238, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const clouds = [
      [130, 155, 190, 42, 0.72],
      [350, 128, 230, 48, 0.68],
      [540, 172, 165, 34, 0.64],
      [870, 145, 210, 44, 0.75],
      [250, 205, 140, 26, 0.52],
      [620, 115, 195, 38, 0.58],
      [960, 195, 150, 28, 0.55],
    ];
    for (const [cx, cy, w, h, a] of clouds) {
      drawCloud(cx, cy, w, h, a);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGantrySignTexture(title, subtitle) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 500, 116);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 58);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 26px monospace';
  ctx.fillText(subtitle, 256, 100);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

class DestructibleBrickWall {
  constructor(scene, centerX, baseY, centerZ, cols, rows, brickMaterial, groundHeightFn = null) {
    this.scene = scene;
    this.cx = centerX;
    this.baseY = baseY;
    this.cz = centerZ;
    this.cols = cols;
    this.rows = rows;
    this.groundHeightFn = groundHeightFn;

    // Realistic chunky masonry brick dimensions (looks substantial at driving speed & 1 draw call!)
    this.bw = 0.88;
    this.bh = 0.44;
    this.bd = 0.72;
    this.gapX = 0.03;
    this.gapY = 0.025;
    this.stepX = this.bw + this.gapX;
    this.stepY = this.bh + this.gapY;

    this.count = cols * rows;
    this.halfSpanX = (cols * this.stepX) * 0.5 + 0.5;
    this.wallHeight = rows * this.stepY;

    const geo = new THREE.BoxGeometry(this.bw, this.bh, this.bd);
    this.mesh = new THREE.InstancedMesh(geo, brickMaterial, this.count);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;

    // Flat typed arrays for zero-GC 60 FPS simulation on mobile
    // state: 0 = intact static in wall, 1 = active flying/tumbling, 2 = settled rubble (sleeping)
    this.state = new Uint8Array(this.count);
    this.origPx = new Float32Array(this.count);
    this.origPy = new Float32Array(this.count);
    this.origPz = new Float32Array(this.count);
    this.px = new Float32Array(this.count);
    this.py = new Float32Array(this.count);
    this.pz = new Float32Array(this.count);
    this.vx = new Float32Array(this.count);
    this.vy = new Float32Array(this.count);
    this.vz = new Float32Array(this.count);
    this.qx = new Float32Array(this.count);
    this.qy = new Float32Array(this.count);
    this.qz = new Float32Array(this.count);
    this.qw = new Float32Array(this.count);
    this.avx = new Float32Array(this.count);
    this.avy = new Float32Array(this.count);
    this.avz = new Float32Array(this.count);
    this.sleepTimer = new Float32Array(this.count);

    this.activeCount = 0;
    this.intactCount = this.count;
    this.rubbleGrid = new Map();

    // Scratch math objects (zero per-frame allocations)
    this._dummy = new THREE.Object3D();
    this._invCarQ = new THREE.Quaternion();
    this._localPt = new THREE.Vector3();
    this._qCur = new THREE.Quaternion();
    this._qDelta = new THREE.Quaternion();
    this._axis = new THREE.Vector3();

    // Natural kiln-fired terracotta color variations per brick (multiplies with brick_diff.jpg)
    const palette = [0xfff2ea, 0xf2dcd2, 0xe4c7bc, 0xffe9de, 0xd8b8ac, 0xf6e2d6];
    const tmpCol = new THREE.Color();

    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const stagger = (r & 1) === 1 ? this.stepX * 0.5 : 0;
      const rowOffset = -((cols - 1) * this.stepX) * 0.5 - this.stepX * 0.25 + stagger;
      const y = baseY + this.bh * 0.5 + r * this.stepY;
      for (let c = 0; c < cols; c++) {
        const x = centerX + rowOffset + c * this.stepX;
        const z = centerZ;
        this.origPx[idx] = x;
        this.origPy[idx] = y;
        this.origPz[idx] = z;

        // Subtle deterministic kiln-fired brick color variation
        const hash = (r * 31 + c * 17) % palette.length;
        tmpCol.setHex(palette[hash]);
        this.mesh.setColorAt(idx, tmpCol);
        idx++;
      }
    }
    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }

    this.reset();
    scene.add(this.mesh);
  }

  reset() {
    this.rubbleGrid.clear();
    this.activeCount = 0;
    this.intactCount = this.count;
    for (let i = 0; i < this.count; i++) {
      this.state[i] = 0;
      this.px[i] = this.origPx[i];
      this.py[i] = this.origPy[i];
      this.pz[i] = this.origPz[i];
      this.vx[i] = 0;
      this.vy[i] = 0;
      this.vz[i] = 0;
      this.qx[i] = 0;
      this.qy[i] = 0;
      this.qz[i] = 0;
      this.qw[i] = 1;
      this.avx[i] = 0;
      this.avy[i] = 0;
      this.avz[i] = 0;
      this.sleepTimer[i] = 0;

      this._dummy.position.set(this.px[i], this.py[i], this.pz[i]);
      this._dummy.quaternion.set(0, 0, 0, 1);
      this._dummy.updateMatrix();
      this.mesh.setMatrixAt(i, this._dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  getFloorY(x, z) {
    return this.groundHeightFn ? this.groundHeightFn(x, z) : this.baseY;
  }

  rubbleKey(x, z) {
    return `${Math.floor(x * 1.15)},${Math.floor(z * 1.15)}`;
  }

  wakeBrick(i, vx, vy, vz, avx, avy, avz) {
    const prev = this.state[i];
    if (prev === 0) {
      this.intactCount--;
    } else if (prev === 2) {
      const key = this.rubbleKey(this.px[i], this.pz[i]);
      const cur = this.rubbleGrid.get(key) || 0;
      if (cur > 0) this.rubbleGrid.set(key, cur - 1);
    }
    if (prev !== 1) {
      this.activeCount++;
    }
    this.state[i] = 1;
    this.vx[i] = vx;
    this.vy[i] = vy;
    this.vz[i] = vz;
    this.avx[i] = avx;
    this.avy[i] = avy;
    this.avz[i] = avz;
    this.sleepTimer[i] = 0;
  }

  collapseUnsupportedAbove() {
    // Structural masonry gravity check: any static brick with BOTH supporting bricks
    // underneath missing caves in realistically under gravity!
    const cols = this.cols;
    const rows = this.rows;
    for (let r = 1; r < rows; r++) {
      const isOdd = (r & 1) === 1;
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (this.state[idx] !== 0) continue;

        // Running bond: odd row brick c rests on even row bricks (c) and (c + 1);
        // even row brick c rests on odd row bricks (c - 1) and (c).
        const leftSupC = isOdd ? c : c - 1;
        const rightSupC = isOdd ? c + 1 : c;
        const leftOk = leftSupC >= 0 && leftSupC < cols && this.state[(r - 1) * cols + leftSupC] === 0;
        const rightOk = rightSupC >= 0 && rightSupC < cols && this.state[(r - 1) * cols + rightSupC] === 0;

        if (!leftOk && !rightOk) {
          this.wakeBrick(
            idx,
            (Math.random() - 0.5) * 1.8,
            -0.6 - Math.random() * 1.2,
            (Math.random() - 0.5) * 2.2,
            (Math.random() - 0.5) * 5.5,
            (Math.random() - 0.5) * 4.0,
            (Math.random() - 0.5) * 5.5
          );
        }
      }
    }
  }

  update(dt, car, onBrickShatter) {
    let anyMoved = false;

    // 1. Fast Car <-> Brick Wall collision & rubble kick check
    if (car && car.chassisBody && car.spec) {
      const cb = car.chassisBody;
      const carX = cb.position.x;
      const carY = cb.position.y;
      const carZ = cb.position.z;
      const carVx = cb.velocity.x;
      const carVy = cb.velocity.y;
      const carVz = cb.velocity.z;
      const carSpeed = Math.hypot(carVx, carVy, carVz);

      const nearWall =
        Math.abs(carX - this.cx) < this.halfSpanX + 4.5 &&
        Math.abs(carZ - this.cz) < 5.5 &&
        carY < this.baseY + this.wallHeight + 3.0;

      const nearRubble =
        this.intactCount < this.count &&
        carSpeed > 1.8 &&
        Math.abs(carX - this.cx) < this.halfSpanX + 24 &&
        Math.abs(carZ - this.cz) < 34;

      if (nearWall || nearRubble) {
        const [hx, hy, hz] = car.spec.chassisHalfExtents;
        const padX = hx + this.bw * 0.52;
        const padY = hy + this.bh * 0.65;
        const padZ = hz + this.bd * 0.55;

        this._invCarQ
          .set(cb.quaternion.x, cb.quaternion.y, cb.quaternion.z, cb.quaternion.w)
          .invert();

        // A. Intact wall breach check
        if (nearWall && this.intactCount > 0) {
          let directHits = 0;
          let sumX = 0;
          let sumY = 0;
          let sumZ = 0;

          for (let i = 0; i < this.count; i++) {
            if (this.state[i] !== 0) continue;
            this._localPt.set(this.px[i] - carX, this.py[i] - carY, this.pz[i] - carZ);
            this._localPt.applyQuaternion(this._invCarQ);
            if (
              Math.abs(this._localPt.x) <= padX &&
              Math.abs(this._localPt.y) <= padY &&
              Math.abs(this._localPt.z) <= padZ
            ) {
              directHits++;
              sumX += this.px[i];
              sumY += this.py[i];
              sumZ += this.pz[i];
            }
          }

          if (directHits > 0) {
            const impactX = sumX / directHits;
            const impactY = sumY / directHits;
            const impactZ = sumZ / directHits;

            if (carSpeed < 4.5) {
              // Gentle low-speed tap (< 16 km/h): solid masonry wall holds firm & stops car cleanly!
              const pushSign = carZ >= this.cz ? 1 : -1;
              if (carVz * pushSign < 0) {
                cb.velocity.z = pushSign * Math.min(0.8, Math.abs(carVz) * 0.12);
                cb.velocity.x *= 0.85;
              }
              cb.position.z += pushSign * 0.04;
            } else {
              // HIGH-ENERGY BRICK WALL SHATTER!
              const blastR = 1.15 + Math.min(2.4, carSpeed * 0.048);
              const blastRSq = blastR * blastR;
              let brokenNow = 0;

              for (let i = 0; i < this.count; i++) {
                if (this.state[i] !== 0) continue;
                const dx = this.px[i] - impactX;
                const dy = this.py[i] - impactY;
                const dz = this.pz[i] - impactZ;
                const dSq = dx * dx + dy * dy + dz * dz;

                let isHit = dSq <= blastRSq;
                if (!isHit) {
                  this._localPt.set(this.px[i] - carX, this.py[i] - carY, this.pz[i] - carZ);
                  this._localPt.applyQuaternion(this._invCarQ);
                  isHit =
                    Math.abs(this._localPt.x) <= padX + 0.2 &&
                    Math.abs(this._localPt.y) <= padY + 0.15 &&
                    Math.abs(this._localPt.z) <= padZ + 0.2;
                }

                if (isHit) {
                  const dist = Math.sqrt(dSq) + 0.15;
                  const prox = Math.max(0.25, 1.0 - dist / (blastR + 1.2));
                  const scatter = (2.8 + carSpeed * 0.28) * prox;
                  const invD = 1 / dist;

                  const bvx =
                    carVx * (0.55 + Math.random() * 0.55) * prox +
                    dx * invD * scatter +
                    (Math.random() - 0.5) * 4.5;
                  const bvy =
                    1.8 +
                    Math.max(0, dy * invD) * scatter * 0.85 +
                    carSpeed * (0.09 + Math.random() * 0.12) * prox +
                    Math.random() * 2.4;
                  const bvz =
                    carVz * (0.58 + Math.random() * 0.58) * prox +
                    dz * invD * scatter * 0.7 +
                    (Math.random() - 0.5) * 4.5;

                  const spin = 6 + Math.min(14, carSpeed * 0.32);
                  this.wakeBrick(
                    i,
                    bvx,
                    bvy,
                    bvz,
                    (Math.random() - 0.5) * spin,
                    (Math.random() - 0.5) * spin,
                    (Math.random() - 0.5) * spin
                  );
                  brokenNow++;
                }
              }

              if (brokenNow > 0) {
                // Unsupported bricks directly above the hole cave in under gravity!
                this.collapseUnsupportedAbove();

                // Realistic car momentum absorption proportional to masonry mass smashed
                const retention = Math.max(0.56, 1.0 - Math.min(24, brokenNow) * 0.017);
                cb.velocity.x *= retention;
                cb.velocity.z *= retention;

                // Inflict authentic hood/bumper deformation, sound & sparks on the car!
                const impactWorldPt = new THREE.Vector3(impactX, impactY, impactZ);
                const impactNormal = new THREE.Vector3(-carVx, 0.12 * carSpeed, -carVz);
                if (impactNormal.lengthSq() < 0.001) impactNormal.set(0, 0, 1);
                impactNormal.normalize();
                car.applyExternalImpact(impactWorldPt, impactNormal, carSpeed * 0.72);

                if (onBrickShatter) {
                  const dustStrength = Math.min(1.0, (carSpeed - 4.0) / 28.0);
                  onBrickShatter(impactWorldPt, Math.min(14, 4 + Math.floor(brokenNow * 0.35)), dustStrength);
                }
              }
            }
          }
        }

        // B. Interactive fallen rubble kicking when driving back over bricks
        if (nearRubble) {
          for (let i = 0; i < this.count; i++) {
            if (this.state[i] === 0) continue;
            const dx = this.px[i] - carX;
            const dz = this.pz[i] - carZ;
            if (dx * dx + dz * dz > 11.0) continue;
            this._localPt.set(dx, this.py[i] - carY, dz);
            this._localPt.applyQuaternion(this._invCarQ);
            if (
              Math.abs(this._localPt.x) <= padX &&
              Math.abs(this._localPt.y) <= padY &&
              Math.abs(this._localPt.z) <= padZ
            ) {
              const kick = 0.65 + Math.random() * 0.45;
              const sidePush = this._localPt.x >= 0 ? 1 : -1;
              this.wakeBrick(
                i,
                carVx * kick + sidePush * (2.2 + carSpeed * 0.18),
                1.6 + Math.min(4.5, carSpeed * 0.14) + Math.random() * 1.4,
                carVz * kick + (Math.random() - 0.5) * 3.0,
                (Math.random() - 0.5) * 12,
                (Math.random() - 0.5) * 12,
                (Math.random() - 0.5) * 12
              );
            }
          }
        }
      }
    }

    // 2. Ultra-fast vectorized rigid-body physics for active flying/tumbling bricks (0 cost when idle!)
    if (this.activeCount > 0) {
      const gravity = 16.8;
      const halfH = this.bh * 0.5;
      const airDrag = Math.max(0.92, 1.0 - 0.25 * dt);

      for (let i = 0; i < this.count; i++) {
        if (this.state[i] !== 1) continue;

        this.vy[i] -= gravity * dt;
        this.vx[i] *= airDrag;
        this.vz[i] *= airDrag;

        this.px[i] += this.vx[i] * dt;
        this.py[i] += this.vy[i] * dt;
        this.pz[i] += this.vz[i] * dt;

        // 3D tumbling orientation integration
        const wx = this.avx[i];
        const wy = this.avy[i];
        const wz = this.avz[i];
        const wMag = Math.hypot(wx, wy, wz);
        if (wMag > 0.02) {
          this._axis.set(wx / wMag, wy / wMag, wz / wMag);
          this._qDelta.setFromAxisAngle(this._axis, wMag * dt);
          this._qCur.set(this.qx[i], this.qy[i], this.qz[i], this.qw[i]);
          this._qCur.premultiply(this._qDelta).normalize();
          this.qx[i] = this._qCur.x;
          this.qy[i] = this._qCur.y;
          this.qz[i] = this._qCur.z;
          this.qw[i] = this._qCur.w;
        }

        // Ground & 3D rubble-heap collision
        const key = this.rubbleKey(this.px[i], this.pz[i]);
        const stackCount = this.rubbleGrid.get(key) || 0;
        const floorY = this.getFloorY(this.px[i], this.pz[i]) + halfH + Math.min(0.85, stackCount * this.bh * 0.62);

        if (this.py[i] <= floorY) {
          this.py[i] = floorY;
          if (this.vy[i] < -1.1) {
            // Crisp masonry bounce + spin kick on asphalt impact
            this.vy[i] = -this.vy[i] * 0.24;
            this.vx[i] *= 0.72;
            this.vz[i] *= 0.72;
            this.avx[i] = this.avx[i] * 0.55 + this.vz[i] * 0.55;
            this.avy[i] *= 0.6;
            this.avz[i] = this.avz[i] * 0.55 - this.vx[i] * 0.55;
          } else {
            this.vy[i] = 0;
            const slideDrag = Math.max(0.0, 1.0 - 9.5 * dt);
            this.vx[i] *= slideDrag;
            this.vz[i] *= slideDrag;
            this.avx[i] *= slideDrag;
            this.avy[i] *= slideDrag;
            this.avz[i] *= slideDrag;

            const horizSq = this.vx[i] * this.vx[i] + this.vz[i] * this.vz[i];
            if (horizSq < 0.06 && wMag < 0.85) {
              this.sleepTimer[i] += dt;
              if (this.sleepTimer[i] > 0.22) {
                this.state[i] = 2;
                this.activeCount--;
                this.vx[i] = this.vy[i] = this.vz[i] = 0;
                this.avx[i] = this.avy[i] = this.avz[i] = 0;
                this.rubbleGrid.set(key, stackCount + 1);
              }
            }
          }
        }

        this._dummy.position.set(this.px[i], this.py[i], this.pz[i]);
        this._dummy.quaternion.set(this.qx[i], this.qy[i], this.qz[i], this.qw[i]);
        this._dummy.updateMatrix();
        this.mesh.setMatrixAt(i, this._dummy.matrix);
        anyMoved = true;
      }
    }

    if (anyMoved) {
      this.mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

export class MapBuilder {
  constructor(scene, world, groundMaterial, defaultMaterial) {
    this.scene = scene;
    this.world = world;
    this.groundMaterial = groundMaterial;
    this.defaultMaterial = defaultMaterial;
    this.texLoader = new THREE.TextureLoader();

    this.daySkyTex = createSkyDomeTexture(false);
    this.nightSkyTex = createSkyDomeTexture(true);

    this.mapObjects = [];
    this.mapBodies = [];
    this.dynamicPairs = [];
    this.destructibleWalls = [];
    this.movingObstacles = [];
    this.scenicUpdaters = [];
    this.nightLampMats = [];
    this.nightWindowMats = [];
    this.nightPointLights = [];
    this.skyDome = null;
    this.isNightMode = false;
  }

  clear() {
    for (const obj of this.mapObjects) {
      this.scene.remove(obj);
      obj.traverse?.((c) => {
        if (c.geometry) c.geometry.dispose();
      });
    }
    for (const body of this.mapBodies) {
      this.world.removeBody(body);
    }
    for (const pl of this.nightPointLights) {
      this.scene.remove(pl);
    }
    this.mapObjects = [];
    this.mapBodies = [];
    this.dynamicPairs = [];
    this.destructibleWalls = [];
    this.movingObstacles = [];
    this.scenicUpdaters = [];
    this.nightLampMats = [];
    this.nightWindowMats = [];
    this.nightPointLights = [];
    this.skyDome = null;
  }

  resetDestructibles() {
    for (const wall of this.destructibleWalls) {
      wall.reset();
    }
  }

  addDestructibleBrickWall(centerX, baseY, centerZ, cols, rows, brickMaterial, pillarMaterial, groundHeightFn = null) {
    const wall = new DestructibleBrickWall(
      this.scene,
      centerX,
      baseY,
      centerZ,
      cols,
      rows,
      brickMaterial,
      groundHeightFn
    );
    this.mapObjects.push(wall.mesh);
    this.destructibleWalls.push(wall);

    // Solid architectural concrete/hazard side pillars framing the breakable masonry wall
    if (pillarMaterial) {
      const pillarOffsetX = wall.halfSpanX + 0.55;
      const pillarH = wall.wallHeight + 0.35;
      this.addStaticBox(1.5, pillarH, 1.5, centerX - pillarOffsetX, baseY + pillarH * 0.5, centerZ, 0, 0, 0, pillarMaterial);
      this.addStaticBox(1.5, pillarH, 1.5, centerX + pillarOffsetX, baseY + pillarH * 0.5, centerZ, 0, 0, 0, pillarMaterial);
    }
    return wall;
  }

  setNightMode(isNight) {
    this.isNightMode = !!isNight;
    if (this.skyDome && this.skyDome.material) {
      this.skyDome.material.map = this.isNightMode ? this.nightSkyTex : this.daySkyTex;
      this.skyDome.material.needsUpdate = true;
    }
    for (const m of this.nightLampMats) {
      m.emissiveIntensity = this.isNightMode ? 4.2 : 0.7;
    }
    for (const m of this.nightWindowMats) {
      m.emissiveIntensity = this.isNightMode ? 2.1 : 0.0;
    }
    for (const pl of this.nightPointLights) {
      pl.intensity = this.isNightMode ? pl.userData.nightIntensity : 0;
    }
  }

  addStaticCollider(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) {
    const body = new CANNON.Body({ mass: 0, material: this.groundMaterial });
    body.addShape(new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)));
    body.position.set(x, y, z);
    body.quaternion.setFromEuler(rx, ry, rz);
    this.world.addBody(body);
    this.mapBodies.push(body);
    return body;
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

    const body = this.addStaticCollider(w, h, d, x, y, z, rx, ry, rz);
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

  addStreetLamp(x, z, yaw, steelPostMat, lampMat, withPointLight = false) {
    const pole = new THREE.Group();
    pole.position.set(x, 0, z);
    pole.rotation.y = yaw;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 8.2, 7), steelPostMat);
    post.position.y = 4.1;
    post.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.16), steelPostMat);
    arm.position.set(-1.0, 8.1, 0);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.45), lampMat);
    lamp.position.set(-1.9, 7.95, 0);
    pole.add(post, arm, lamp);
    this.scene.add(pole);
    this.mapObjects.push(pole);

    // Real collision for streetlamp pole base!
    this.addStaticCollider(0.48, 8.2, 0.48, x, 4.1, z);

    if (withPointLight) {
      const worldLamp = new THREE.Vector3(-1.9, 7.2, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
      const pl = new THREE.PointLight(0xffdf9e, 0, 44, 1.35);
      pl.position.set(x + worldLamp.x, worldLamp.y, z + worldLamp.z);
      pl.userData.nightIntensity = 52;
      this.scene.add(pl);
      this.nightPointLights.push(pl);
    }
  }

  buildDetailedHorizonAndSky() {
    // 1. Rich Sky Dome (swaps seamlessly between Day sky and Starlit Night sky!)
    const skyGeo = new THREE.SphereGeometry(900, 32, 20);
    const skyMat = new THREE.MeshBasicMaterial({
      map: this.isNightMode ? this.nightSkyTex : this.daySkyTex,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    this.skyDome = skyDome;
    this.scene.add(skyDome);
    this.mapObjects.push(skyDome);
    this.scenicUpdaters.push((t) => {
      skyDome.rotation.y = t * 0.003;
    });

    // 2. Sculpted Multi-Ring 3D Mountain Range with Photo Rock + Normal Map Relief
    const mountainRockTex = loadPhotoTex(this.texLoader, 'rock_diff.jpg', 22, 4, true);
    const mountainRockNor = loadPhotoTex(this.texLoader, 'rock_nor.jpg', 22, 4, false);

    const buildMountainRing = (innerR, outerR, segments, maxHeight, seed, snowHeight) => {
      const geo = new THREE.RingGeometry(innerR, outerR, segments, 6);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);

      const cForest = new THREE.Color(0x527d4e);
      const cSlope = new THREE.Color(0x889184);
      const cRock = new THREE.Color(0xadb3bc);
      const cSnow = new THREE.Color(0xffffff);
      const tmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        const vx = pos.getX(i);
        const vz = pos.getZ(i);
        const dist = Math.hypot(vx, vz);
        const ang = Math.atan2(vz, vx);
        const u = Math.max(0, Math.min(1, (dist - innerR) / (outerR - innerR)));
        const envelope = Math.sin(u * Math.PI);

        const ridge =
          Math.abs(Math.sin(ang * 5 + seed)) * 0.52 +
          Math.abs(Math.cos(ang * 11 - seed * 1.7)) * 0.3 +
          Math.sin(ang * 19 + dist * 0.025) * 0.18 +
          0.18;

        const h = Math.max(-1.5, envelope * ridge * maxHeight - 1.5);
        pos.setY(i, h);

        if (h < maxHeight * 0.26) {
          tmp.copy(cForest).lerp(cSlope, Math.max(0, h / (maxHeight * 0.26)));
        } else if (h < snowHeight) {
          tmp.copy(cSlope).lerp(cRock, (h - maxHeight * 0.26) / Math.max(1, snowHeight - maxHeight * 0.26));
        } else {
          tmp.copy(cRock).lerp(cSnow, Math.min(1, (h - snowHeight) / (maxHeight * 0.22)));
        }
        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
      }

      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        map: mountainRockTex,
        normalMap: mountainRockNor,
        normalScale: new THREE.Vector2(1.3, 1.3),
        vertexColors: true,
        roughness: 0.94,
        metalness: 0.02,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = false;
      this.scene.add(mesh);
      this.mapObjects.push(mesh);
    };

    buildMountainRing(245, 390, 72, 48, 0.8, 999);
    buildMountainRing(365, 650, 88, 134, 2.4, 74);

    // 3. Detailed Multi-Tiered Pine Tree Clusters with wood-bark photo + normal relief
    const barkTex = loadPhotoTex(this.texLoader, 'wood_diff.jpg', 1, 2, true);
    const barkNor = loadPhotoTex(this.texLoader, 'wood_nor.jpg', 1, 2, false);
    this._treeMats = {
      trunk: new THREE.MeshStandardMaterial({
        map: barkTex,
        normalMap: barkNor,
        normalScale: new THREE.Vector2(1.1, 1.1),
        color: 0x6b4c33,
        roughness: 0.95,
      }),
      leafDark: new THREE.MeshStandardMaterial({ color: 0x1e4626, roughness: 0.88 }),
      leafMid: new THREE.MeshStandardMaterial({ color: 0x2a5f32, roughness: 0.86 }),
    };
    this._treeGeos = {
      trunk: new THREE.CylinderGeometry(0.32, 0.48, 3.2, 6),
      t1: new THREE.ConeGeometry(2.6, 5.2, 7),
      t2: new THREE.ConeGeometry(2.0, 4.4, 7),
      t3: new THREE.ConeGeometry(1.3, 3.4, 7),
    };

    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2 + (i % 3) * 0.04;
      const dist = 228 + (i % 5) * 14;
      this.addPineTree(Math.cos(a) * dist, -0.1, Math.sin(a) * dist, 0.85 + (i % 4) * 0.28, false);
    }

    // 4. Slowly Spinning Wind Turbines on the distant ridge
    const turbineWhite = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.4, metalness: 0.2 });
    const turbineRed = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0xdc2626,
      emissiveIntensity: 0.6,
      roughness: 0.5,
    });
    const turbineSpots = [
      [-185, 8, -245],
      [-120, 11, -270],
      [140, 10, -260],
      [195, 7, -230],
    ];
    for (let idx = 0; idx < turbineSpots.length; idx++) {
      const [wx, wy, wz] = turbineSpots[idx];
      const base = new THREE.Group();
      base.position.set(wx, wy, wz);

      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 42, 10), turbineWhite);
      tower.position.y = 21;
      base.add(tower);

      const nacelle = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.4, 5.4), turbineWhite);
      nacelle.position.set(0, 42.5, 0);
      base.add(nacelle);

      const hub = new THREE.Group();
      hub.position.set(0, 42.5, 3.0);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 8), turbineRed);
      nose.rotation.x = Math.PI / 2;
      hub.add(nose);

      for (let b = 0; b < 3; b++) {
        const bladeWrap = new THREE.Group();
        bladeWrap.rotation.z = (b / 3) * Math.PI * 2;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 17, 0.25), turbineWhite);
        blade.position.y = 9;
        bladeWrap.add(blade);
        hub.add(bladeWrap);
      }

      base.add(hub);
      base.rotation.y = (idx - 1.5) * 0.22;
      this.scene.add(base);
      this.mapObjects.push(base);

      const speed = 0.75 + idx * 0.12;
      this.scenicUpdaters.push((t) => {
        hub.rotation.z = -t * speed;
      });
    }
  }

  addPineTree(tx, ty, tz, sc = 1.0, solidCollider = true) {
    if (!this._treeGeos || !this._treeMats) return;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(this._treeGeos.trunk, this._treeMats.trunk);
    trunk.position.y = 1.6;
    const t1 = new THREE.Mesh(this._treeGeos.t1, this._treeMats.leafDark);
    t1.position.y = 4.6;
    const t2 = new THREE.Mesh(this._treeGeos.t2, this._treeMats.leafMid);
    t2.position.y = 7.4;
    const t3 = new THREE.Mesh(this._treeGeos.t3, this._treeMats.leafDark);
    t3.position.y = 9.7;
    tree.add(trunk, t1, t2, t3);
    tree.position.set(tx, ty, tz);
    tree.scale.setScalar(sc);
    this.scene.add(tree);
    this.mapObjects.push(tree);

    if (solidCollider) {
      this.addStaticCollider(0.95 * sc, 5.0 * sc, 0.95 * sc, tx, ty + 2.5 * sc, tz);
    }
  }

  buildProvingGroundLandmarks(hazardMat, concreteMat) {
    const hangarMetalTex = loadPhotoTex(this.texLoader, 'metal_diff.jpg', 5, 2, true);
    const hangarMetalNor = loadPhotoTex(this.texLoader, 'metal_nor.jpg', 5, 2, false);
    const roofMetalTex = loadPhotoTex(this.texLoader, 'metal_diff.jpg', 6, 4, true);
    const roofMetalNor = loadPhotoTex(this.texLoader, 'metal_nor.jpg', 6, 4, false);
    const towerConcreteTex = loadPhotoTex(this.texLoader, 'concrete_diff.jpg', 2, 5, true);
    const towerConcreteNor = loadPhotoTex(this.texLoader, 'concrete_nor.jpg', 2, 5, false);

    const metalWallMat = new THREE.MeshStandardMaterial({
      map: hangarMetalTex,
      normalMap: hangarMetalNor,
      normalScale: new THREE.Vector2(1.25, 1.25),
      color: 0xd0d8e2,
      roughness: 0.55,
      metalness: 0.45,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      map: roofMetalTex,
      normalMap: roofMetalNor,
      normalScale: new THREE.Vector2(1.1, 1.1),
      color: 0x64748b,
      roughness: 0.65,
      metalness: 0.4,
    });
    const towerMat = new THREE.MeshStandardMaterial({
      map: towerConcreteTex,
      normalMap: towerConcreteNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.88,
      metalness: 0.05,
    });
    const obsGlassMat = new THREE.MeshStandardMaterial({
      color: 0x0f253c,
      emissive: 0xffd27d,
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.85,
    });
    this.nightWindowMats.push(obsGlassMat);

    const steelPostMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.72 });
    const redBeaconMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 2.2,
    });

    // 1. Proving-Grounds Hangar & Control Tower on left side (-54, 0, -52) WITH REAL COLLISIONS!
    const complex = new THREE.Group();
    complex.position.set(-54, 0, -52);

    const hangar = new THREE.Mesh(new THREE.BoxGeometry(18, 9, 28), metalWallMat);
    hangar.position.set(0, 4.5, 0);
    hangar.castShadow = true;
    hangar.receiveShadow = true;
    complex.add(hangar);
    // REAL Hangar Solid Collider!
    this.addStaticCollider(18.2, 9.2, 28.2, -54, 4.5, -52);

    const hangarRoof = new THREE.Mesh(new THREE.BoxGeometry(19.2, 1.2, 29.2), roofMat);
    hangarRoof.position.set(0, 9.4, 0);
    complex.add(hangarRoof);

    const bayDoorMat = new THREE.MeshStandardMaterial({
      map: loadPhotoTex(this.texLoader, 'metal_diff.jpg', 2, 2, true),
      normalMap: loadPhotoTex(this.texLoader, 'metal_nor.jpg', 2, 2, false),
      normalScale: new THREE.Vector2(1.1, 1.1),
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.45,
    });
    for (const dz of [-7, 7]) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.2, 8.5), bayDoorMat);
      door.position.set(9.1, 3.1, dz);
      complex.add(door);
    }

    // Observation Control Tower next to hangar WITH REAL COLLISION!
    const towerShaft = new THREE.Mesh(new THREE.BoxGeometry(7, 17, 7), towerMat);
    towerShaft.position.set(2, 8.5, 20);
    towerShaft.castShadow = true;
    complex.add(towerShaft);
    this.addStaticCollider(7.2, 17, 7.2, -52, 8.5, -32);

    const obsDeck = new THREE.Mesh(new THREE.BoxGeometry(9.2, 3.8, 9.2), obsGlassMat);
    obsDeck.position.set(2, 18.8, 20);
    complex.add(obsDeck);

    const obsRoof = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.9, 10.2), roofMat);
    obsRoof.position.set(2, 21.1, 20);
    complex.add(obsRoof);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.35, 11, 8), steelPostMat);
    mast.position.set(2, 26.8, 20);
    complex.add(mast);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), redBeaconMat);
    beacon.position.set(2, 32.5, 20);
    complex.add(beacon);

    this.scene.add(complex);
    this.mapObjects.push(complex);

    // 2. Overhead Steel Crash-Test Runway Gantry Arch at z = -26 WITH REAL PILLAR COLLIDERS!
    const gantry = new THREE.Group();
    gantry.position.set(0, 0, -26);
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.9, 7.6, 0.9), hazardMat);
    pL.position.set(-9.4, 3.8, 0);
    pL.castShadow = true;
    const pR = pL.clone();
    pR.position.x = 9.4;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(20.2, 1.0, 1.1), steelPostMat);
    beam.position.set(0, 7.6, 0);
    beam.castShadow = true;
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 2.3, 0.3),
      new THREE.MeshStandardMaterial({
        map: createGantrySignTexture('ПОЛИГОН КРАШ-ТЕСТ', 'СТЕНА УДАРА • 100 М'),
        roughness: 0.4,
      })
    );
    signBoard.position.set(0, 7.8, 0.6);
    gantry.add(pL, pR, beam, signBoard);
    this.scene.add(gantry);
    this.mapObjects.push(gantry);

    // Real colliders for Gantry Pillars!
    this.addStaticCollider(1.0, 7.6, 1.0, -9.4, 3.8, -26);
    this.addStaticCollider(1.0, 7.6, 1.0, 9.4, 3.8, -26);

    // 3. Highway Light Poles along the main crash runway (real colliders + night pools of light!)
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffe4a0,
      emissiveIntensity: 0.7,
    });
    this.nightLampMats.push(lampMat);

    let poleIndex = 0;
    for (let z = 6; z >= -118; z -= 24) {
      for (const side of [-1, 1]) {
        const addLight = poleIndex % 2 === 0 && side === 1;
        this.addStreetLamp(side * 10.6, z, side > 0 ? 0 : Math.PI, steelPostMat, lampMat, addLight);
      }
      poleIndex++;
    }

    // 4. Trackside Steel Guardrails flanking the runway WITH REAL COLLIDERS!
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.72, 138), steelPostMat);
      rail.position.set(side * 11.4, 0.68, -58);
      rail.castShadow = true;
      this.scene.add(rail);
      this.mapObjects.push(rail);
      this.addStaticCollider(0.55, 1.2, 138, side * 11.4, 0.6, -58);
    }
  }

  build(mapId, isNight = false) {
    this.clear();
    this.isNightMode = !!isNight;
    this.buildDetailedHorizonAndSky();

    let spawnInfo;
    if (mapId === 'canyon') {
      spawnInfo = this.buildCanyonMap();
    } else if (mapId === 'loop') {
      spawnInfo = this.buildLoopCircuitMap();
    } else {
      spawnInfo = this.buildProvingGrounds();
    }

    this.setNightMode(this.isNightMode);
    return spawnInfo;
  }

  buildProvingGrounds() {
    // Real CC0 photo PBR textures + crisp high-contrast normal-map light-illusion relief!
    const asphaltTex = loadPhotoTex(this.texLoader, 'asphalt_diff.jpg', 48, 48, true);
    const asphaltNor = loadPhotoTex(this.texLoader, 'asphalt_nor.jpg', 48, 48, false);
    const runwayTex = loadPhotoTex(this.texLoader, 'runway_road_diff.jpg', 1, 22, true);
    const runwayNor = loadPhotoTex(this.texLoader, 'asphalt_nor.jpg', 2, 32, false);
    const hazardTex = createHazardTexture();

    const brickTex = loadPhotoTex(this.texLoader, 'brick_diff.jpg', 0.45, 0.25, true);
    const brickNor = loadPhotoTex(this.texLoader, 'brick_nor.jpg', 0.45, 0.25, false);

    const concreteTex = loadPhotoTex(this.texLoader, 'concrete_diff.jpg', 2, 1, true);
    const concreteNor = loadPhotoTex(this.texLoader, 'concrete_nor.jpg', 2, 1, false);
    const perimeterConcreteTex = loadPhotoTex(this.texLoader, 'concrete_diff.jpg', 56, 1, true);
    const perimeterConcreteNor = loadPhotoTex(this.texLoader, 'concrete_nor.jpg', 56, 1, false);

    const grassMeadowTex = loadPhotoTex(this.texLoader, 'grasslight-big.jpg', 42, 42, true);
    const grassVergeTex = loadPhotoTex(this.texLoader, 'grass_diff.jpg', 18, 48, true);
    const grassVergeNor = loadPhotoTex(this.texLoader, 'grass_nor.jpg', 18, 48, false);
    const woodTex = loadPhotoTex(this.texLoader, 'wood_diff.jpg', 1, 1, true);
    const woodNor = loadPhotoTex(this.texLoader, 'wood_nor.jpg', 1, 1, false);
    const metalRampTex = loadPhotoTex(this.texLoader, 'metal_diff.jpg', 2, 3, true);
    const metalRampNor = loadPhotoTex(this.texLoader, 'metal_nor.jpg', 2, 3, false);

    // Asphalt arena pad
    const groundGeo = new THREE.PlaneGeometry(460, 460);
    const groundMat = new THREE.MeshStandardMaterial({
      map: asphaltTex,
      normalMap: asphaltNor,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.88,
      metalness: 0.06,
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

    // Photo-textured grass fields with normal-map relief flanking both sides
    const vergeMat = new THREE.MeshStandardMaterial({
      map: grassVergeTex,
      normalMap: grassVergeNor,
      normalScale: new THREE.Vector2(1.15, 1.15),
      color: 0xb7d49a,
      roughness: 0.94,
    });
    for (const side of [-1, 1]) {
      const verge = new THREE.Mesh(new THREE.PlaneGeometry(156, 412), vergeMat);
      verge.rotation.x = -Math.PI / 2;
      verge.position.set(side * 128, 0.012, 0);
      verge.receiveShadow = true;
      this.scene.add(verge);
      this.mapObjects.push(verge);
    }

    // Outer valley grass apron
    const apronGeo = new THREE.RingGeometry(210, 640, 48);
    const apronMat = new THREE.MeshStandardMaterial({
      map: grassMeadowTex,
      color: 0x86a86e,
      roughness: 0.96,
    });
    const apronMesh = new THREE.Mesh(apronGeo, apronMat);
    apronMesh.rotation.x = -Math.PI / 2;
    apronMesh.position.y = -0.05;
    apronMesh.receiveShadow = true;
    this.scene.add(apronMesh);
    this.mapObjects.push(apronMesh);

    // Main crash-test road runway
    const runwayGeo = new THREE.PlaneGeometry(16, 280);
    const runwayMat = new THREE.MeshStandardMaterial({
      map: runwayTex,
      normalMap: runwayNor,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.82,
      metalness: 0.07,
    });
    const runwayMesh = new THREE.Mesh(runwayGeo, runwayMat);
    runwayMesh.rotation.x = -Math.PI / 2;
    runwayMesh.position.set(0, 0.025, -95);
    runwayMesh.receiveShadow = true;
    this.scene.add(runwayMesh);
    this.mapObjects.push(runwayMesh);

    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      normalMap: concreteNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.86,
      metalness: 0.06,
    });
    const perimeterWallMat = new THREE.MeshStandardMaterial({
      map: perimeterConcreteTex,
      normalMap: perimeterConcreteNor,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.86,
      metalness: 0.05,
    });
    const brickWallMat = new THREE.MeshStandardMaterial({
      map: brickTex,
      normalMap: brickNor,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.88,
    });
    const hazardMat = new THREE.MeshStandardMaterial({
      map: hazardTex,
      roughness: 0.52,
      metalness: 0.16,
    });
    const rampMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      normalMap: woodNor,
      normalScale: new THREE.Vector2(1.15, 1.15),
      color: 0xe69f3a,
      roughness: 0.62,
      metalness: 0.15,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      map: metalRampTex,
      normalMap: metalRampNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.42,
      metalness: 0.55,
    });
    const barrelRedMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      roughness: 0.36,
      metalness: 0.52,
    });
    const crateMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      normalMap: woodNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      color: 0xd4ad7e,
      roughness: 0.84,
      metalness: 0.04,
    });

    this.buildProvingGroundLandmarks(hazardMat, concreteMat);

    // Roadside pine groves (WITH real trunk colliders!)
    const groveCoords = [
      [-64, -20], [-72, -32], [-66, -48], [-78, -62], [-62, -88], [-74, -104],
      [64, -18], [72, -36], [68, -54], [76, -74], [65, -96], [74, -118],
      [-55, 22], [-68, 30], [58, 24], [70, 34],
    ];
    for (const [gx, gz] of groveCoords) {
      this.addPineTree(gx, -0.1, gz, 1.0 + (Math.abs(gx + gz) % 3) * 0.25, true);
    }

    // 1. Destructible Head-On Crash-Test Brick Wall at z = -128 (162 real 3D bricks in 1 InstancedMesh draw call!)
    this.addDestructibleBrickWall(0, 0, -128, 18, 9, brickWallMat, hazardMat);

    // 2. Suspension Washboard / Speed-Bump Gauntlet (left lane x = -22)
    for (let i = 0; i < 14; i++) {
      const zPos = -18 - i * 4.2;
      const sideOffset = i % 2 === 0 ? -2.2 : 2.2;
      this.addStaticBox(5.2, 0.34, 1.35, -22 + sideOffset, 0.12, zPos, 0, 0, 0, hazardMat);
    }

    // 3. Dual Stunt Launch Ramps
    this.addStaticBox(9, 0.6, 13, 22, 1.55, -45, 0.28, 0, 0, rampMat);
    this.addStaticBox(10, 0.6, 14, 22, 1.55, -78, -0.22, 0, 0, concreteMat);
    this.addStaticBox(9, 0.6, 16, 38, 2.8, -56, 0.38, 0, 0, steelMat);

    // 4. Side/Pole Impact Columns along x = -38
    for (let i = 0; i < 5; i++) {
      const zPos = -24 - i * 18;
      this.addStaticBox(0.95, 5.0, 0.95, -38, 2.5, zPos, 0, 0, 0, hazardMat);
    }

    // 5. Destructible Physics Barrel Pyramid on runway (lightweight 24kg — will NOT break engine!)
    const pyramidZ = -48;
    for (let row = 0; row < 3; row++) {
      const count = 4 - row;
      for (let c = 0; c < count; c++) {
        const bx = (c - (count - 1) / 2) * 1.1;
        const by = 0.55 + row * 1.05;
        this.addDynamicBarrel(0.45, 1.02, bx, by, pyramidZ, barrelRedMat);
      }
    }

    // Stacked wooden crates at z = -82
    for (let row = 0; row < 3; row++) {
      for (let col = -1; col <= 1; col++) {
        this.addDynamicBox(1.35, 1.35, 1.35, col * 1.45, 0.68 + row * 1.38, -82, 42, crateMat);
      }
    }

    // Jersey concrete barrier row at z = -104
    for (let i = -2; i <= 2; i++) {
      this.addDynamicBox(2.4, 1.05, 0.85, i * 2.6, 0.54, -104, 180, concreteMat);
    }

    // 6. Moving Hydraulic Sweeper Arm on side pad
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
    sweeperBody.position.set(24, 0.95, -108);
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

    // Perimeter concrete slab walls
    const wallDist = 206;
    this.addStaticBox(wallDist * 2, 3.2, 2.8, 0, 1.6, -wallDist, 0, 0, 0, perimeterWallMat);
    this.addStaticBox(wallDist * 2, 3.2, 2.8, 0, 1.6, wallDist, 0, 0, 0, perimeterWallMat);
    this.addStaticBox(2.8, 3.2, wallDist * 2, -wallDist, 1.6, 0, 0, 0, 0, perimeterWallMat);
    this.addStaticBox(2.8, 3.2, wallDist * 2, wallDist, 1.6, 0, 0, 0, 0, perimeterWallMat);

    return { spawnPos: new THREE.Vector3(0, 1.4, 8), spawnYaw: 0 };
  }

  // ============================================================================
  // NEW 3RD MAP: CLOSED-LOOP HIGH-SPEED CIRCUIT («Кольцевая трасса»)
  // ============================================================================
  buildLoopCircuitMap() {
    const grassTex = loadPhotoTex(this.texLoader, 'grass_diff.jpg', 46, 46, true);
    const grassNor = loadPhotoTex(this.texLoader, 'grass_nor.jpg', 46, 46, false);
    const outerGrassTex = loadPhotoTex(this.texLoader, 'grasslight-big.jpg', 42, 42, true);
    const roadTex = loadPhotoTex(this.texLoader, 'runway_road_diff.jpg', 1, 1, true);
    const roadNor = loadPhotoTex(this.texLoader, 'asphalt_nor.jpg', 1, 1, false);
    const concreteTex = loadPhotoTex(this.texLoader, 'concrete_diff.jpg', 2, 1, true);
    const concreteNor = loadPhotoTex(this.texLoader, 'concrete_nor.jpg', 2, 1, false);
    const metalTex = loadPhotoTex(this.texLoader, 'metal_diff.jpg', 5, 2, true);
    const metalNor = loadPhotoTex(this.texLoader, 'metal_nor.jpg', 5, 2, false);
    const curbTex = createCurbTexture();
    const hazardTex = createHazardTexture();

    // Lush ground meadow under the entire circuit
    const groundMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      normalMap: grassNor,
      normalScale: new THREE.Vector2(1.15, 1.15),
      color: 0xa4c686,
      roughness: 0.94,
    });
    const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    this.scene.add(groundMesh);
    this.mapObjects.push(groundMesh);

    const groundBody = new CANNON.Body({ mass: 0, material: this.groundMaterial });
    groundBody.addShape(new CANNON.Plane());
    groundBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
    this.world.addBody(groundBody);
    this.mapBodies.push(groundBody);

    // Outer valley skirt
    const apron = new THREE.Mesh(
      new THREE.RingGeometry(235, 650, 48),
      new THREE.MeshStandardMaterial({ map: outerGrassTex, color: 0x7e9e66, roughness: 0.96 })
    );
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.05;
    this.scene.add(apron);
    this.mapObjects.push(apron);

    // Parametric smooth closed-loop circuit (stadium oval with slight chicane flow!)
    // Straightaways ~120m + sweeping R=82m curves -> ~950m continuous loop!
    const N = 72;
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      // Superellipse stadium shape for crisp straights and wide fast corners
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const sx = Math.sign(cosA) * Math.pow(Math.abs(cosA), 0.72) * 116;
      const sz = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.72) * 158;
      pts.push(new THREE.Vector3(sx, 0, sz));
    }

    const roadHalfW = 9.5; // 19m wide sweeping highway circuit!
    const curbW = 1.4;
    const roadMat = new THREE.MeshStandardMaterial({
      map: roadTex,
      normalMap: roadNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.82,
      metalness: 0.06,
    });
    const curbMat = new THREE.MeshStandardMaterial({
      map: curbTex,
      roughness: 0.75,
    });
    const barrierMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      normalMap: concreteNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      roughness: 0.86,
    });
    const steelPostMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.72 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xffe4a0,
      emissiveIntensity: 0.7,
    });
    this.nightLampMats.push(lampMat);

    // Build continuous seamless asphalt ribbon + apex curbs + SOLID guardrail walls + streetlamps!
    const roadVerts = [];
    const roadUvs = [];
    const roadIndices = [];
    const innerCurbVerts = [];
    const innerCurbUvs = [];
    const outerCurbVerts = [];
    const outerCurbUvs = [];
    const curbIndices = [];

    let vCursor = 0;
    for (let i = 0; i <= N; i++) {
      const p = pts[i % N];
      const pPrev = pts[(i - 1 + N) % N];
      const pNext = pts[(i + 1) % N];
      const tangent = pNext.clone().sub(pPrev).normalize();
      const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

      const pIn = p.clone().addScaledVector(right, -roadHalfW);
      const pOut = p.clone().addScaledVector(right, roadHalfW);
      const cInEdge = p.clone().addScaledVector(right, -(roadHalfW + curbW));
      const cOutEdge = p.clone().addScaledVector(right, roadHalfW + curbW);

      roadVerts.push(pIn.x, 0.03, pIn.z, pOut.x, 0.03, pOut.z);
      roadUvs.push(0, i * 1.1, 1, i * 1.1);

      innerCurbVerts.push(cInEdge.x, 0.035, cInEdge.z, pIn.x, 0.035, pIn.z);
      innerCurbUvs.push(0, i * 2.2, 1, i * 2.2);

      outerCurbVerts.push(pOut.x, 0.035, pOut.z, cOutEdge.x, 0.035, cOutEdge.z);
      outerCurbUvs.push(0, i * 2.2, 1, i * 2.2);

      if (i < N) {
        roadIndices.push(vCursor, vCursor + 1, vCursor + 2, vCursor + 1, vCursor + 3, vCursor + 2);
        curbIndices.push(vCursor, vCursor + 1, vCursor + 2, vCursor + 1, vCursor + 3, vCursor + 2);
      }
      vCursor += 2;
    }

    const makeRibbon = (verts, uvs, indices, mat) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(indices);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      this.scene.add(m);
      this.mapObjects.push(m);
    };

    makeRibbon(roadVerts, roadUvs, roadIndices, roadMat);
    makeRibbon(innerCurbVerts, innerCurbUvs, curbIndices, curbMat);
    makeRibbon(outerCurbVerts, outerCurbUvs, curbIndices, curbMat);

    // Add REAL solid outer & inner concrete guardrails + glowing streetlamps around the entire loop!
    for (let i = 0; i < N; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % N];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const segVec = b.clone().sub(a);
      const segLen = segVec.length() + 0.6;
      const yaw = Math.atan2(segVec.x, segVec.z);
      const right = new THREE.Vector3(-segVec.z, 0, segVec.x).normalize();

      // Outer & inner concrete walls
      for (const side of [-1, 1]) {
        const wallDist = roadHalfW + curbW + 1.8;
        const wx = mid.x + right.x * side * wallDist;
        const wz = mid.z + right.z * side * wallDist;
        this.addStaticBox(0.85, 1.35, segLen, wx, 0.68, wz, 0, yaw, 0, barrierMat);
      }

      // Streetlamps spaced every 4 segments around the entire loop
      if (i % 4 === 0) {
        const lampOff = roadHalfW + curbW + 2.8;
        const lx = mid.x + right.x * lampOff;
        const lz = mid.z + right.z * lampOff;
        const faceInYaw = Math.atan2(-right.x, -right.z) + Math.PI / 2;
        const addPt = i % 12 === 0;
        this.addStreetLamp(lx, lz, faceInYaw, steelPostMat, lampMat, addPt);
      }
    }

    // Start / Finish Gantry Arch on the East straight (x ≈ 116, z ≈ 0) WITH REAL PILLAR COLLIDERS!
    const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.55 });
    const sfX = pts[0].x;
    const sfZ = pts[0].z;
    const gantry = new THREE.Group();
    gantry.position.set(sfX, 0, sfZ);
    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.0, 8.2, 1.0), hazardMat);
    pL.position.set(-10.8, 4.1, 0);
    pL.castShadow = true;
    const pR = pL.clone();
    pR.position.x = 10.8;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(22.8, 1.1, 1.1), steelPostMat);
    beam.position.set(0, 8.2, 0);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(11.6, 2.4, 0.35),
      new THREE.MeshStandardMaterial({
        map: createGantrySignTexture('КОЛЬЦЕВАЯ ТРАССА', 'СТАРТ / ФИНИШ • 950 М'),
        roughness: 0.4,
      })
    );
    signBoard.position.set(0, 8.3, 0.65);
    gantry.add(pL, pR, beam, signBoard);
    this.scene.add(gantry);
    this.mapObjects.push(gantry);
    this.addStaticCollider(1.1, 8.2, 1.1, sfX - 10.8, 4.1, sfZ);
    this.addStaticCollider(1.1, 8.2, 1.1, sfX + 10.8, 4.1, sfZ);

    // Pit Garage & Grandstand Bleachers overlooking the Start/Finish straight (WITH REAL COLLIDERS!)
    const pitMat = new THREE.MeshStandardMaterial({
      map: metalTex,
      normalMap: metalNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      color: 0xd0d8e2,
      roughness: 0.55,
      metalness: 0.45,
    });
    this.addStaticBox(16, 8, 42, sfX + 26, 4, -8, 0, 0, 0, pitMat);
    this.addStaticBox(12, 6, 36, sfX - 28, 3, -12, 0, 0, 0, barrierMat);

    // Infield Pine Forest Groves inside the circuit (WITH solid trunk colliders!)
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const rx = 55 + (i % 3) * 12;
      const rz = 85 + (i % 4) * 14;
      this.addPineTree(Math.cos(a) * rx, -0.1, Math.sin(a) * rz, 1.0 + (i % 3) * 0.25, true);
    }

    // Spawn cleanly on the main East straight facing north (-Z) toward the Start/Finish arch!
    return { spawnPos: new THREE.Vector3(sfX, 1.4, 18), spawnYaw: 0 };
  }

  buildCanyonMap() {
    const grassTex = loadPhotoTex(this.texLoader, 'grass_diff.jpg', 28, 28, true);
    const grassNor = loadPhotoTex(this.texLoader, 'grass_nor.jpg', 28, 28, false);
    const outerGrassTex = loadPhotoTex(this.texLoader, 'grasslight-big.jpg', 42, 42, true);
    const woodTex = loadPhotoTex(this.texLoader, 'wood_diff.jpg', 2, 3, true);
    const woodNor = loadPhotoTex(this.texLoader, 'wood_nor.jpg', 2, 3, false);
    const rockTex = loadPhotoTex(this.texLoader, 'rock_diff.jpg', 1, 1, true);
    const rockNor = loadPhotoTex(this.texLoader, 'rock_nor.jpg', 1, 1, false);

    const hazardTex = createHazardTexture();
    const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 });
    const woodMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      normalMap: woodNor,
      normalScale: new THREE.Vector2(1.2, 1.2),
      color: 0xc9a070,
      roughness: 0.84,
    });
    const rockMat = new THREE.MeshStandardMaterial({
      map: rockTex,
      normalMap: rockNor,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.9,
    });

    const sizeX = 56;
    const sizeZ = 56;
    const elementSize = 5.5;
    const matrix = [];

    const heightFn = (wx, wz) => {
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

    const planeGeo = new THREE.PlaneGeometry(
      (sizeX - 1) * elementSize,
      (sizeZ - 1) * elementSize,
      sizeX - 1,
      sizeZ - 1
    );
    planeGeo.rotateX(-Math.PI / 2);
    const pos = planeGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cLow = new THREE.Color(0x9ec484);
    const cMid = new THREE.Color(0xcab494);
    const cHigh = new THREE.Color(0xa6aeb8);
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
      normalMap: grassNor,
      normalScale: new THREE.Vector2(1.25, 1.25),
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    this.scene.add(terrainMesh);
    this.mapObjects.push(terrainMesh);

    const rampZ = -34;
    const rampY = heightFn(0, rampZ) + 1.4;
    this.addStaticBox(8, 0.55, 13, 0, rampY, rampZ, 0.3, 0, 0, woodMat);

    const boulderCoords = [
      [-14, -22], [16, -28], [-24, -55], [22, -62], [8, -88], [-18, -94],
    ];
    for (const [bx, bz] of boulderCoords) {
      const by = heightFn(bx, bz) + 1.1;
      this.addStaticBox(2.8, 2.4, 2.6, bx, by, bz, 0.2, bx * 0.3, 0.15, rockMat);
    }

    const canyonApron = new THREE.Mesh(
      new THREE.RingGeometry(138, 650, 48),
      new THREE.MeshStandardMaterial({
        map: outerGrassTex,
        color: 0x7c9c64,
        roughness: 0.96,
      })
    );
    canyonApron.rotation.x = -Math.PI / 2;
    canyonApron.position.y = -0.2;
    this.scene.add(canyonApron);
    this.mapObjects.push(canyonApron);

    const canyonTrees = [
      [-32, -18], [-44, -40], [-36, -74], [-48, -102],
      [30, -24], [46, -48], [38, -78], [52, -96],
      [-28, 28], [32, 30], [-56, 8], [58, 10],
    ];
    for (const [tx, tz] of canyonTrees) {
      this.addPineTree(tx, heightFn(tx, tz) - 0.3, tz, 0.9 + (Math.abs(tx + tz) % 3) * 0.25, true);
    }

    const canyonBrickTex = loadPhotoTex(this.texLoader, 'brick_diff.jpg', 0.45, 0.25, true);
    const canyonBrickNor = loadPhotoTex(this.texLoader, 'brick_nor.jpg', 0.45, 0.25, false);
    const canyonBrickMat = new THREE.MeshStandardMaterial({
      map: canyonBrickTex,
      normalMap: canyonBrickNor,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.88,
    });
    const wz = -108;
    this.addDestructibleBrickWall(0, heightFn(0, wz), wz, 14, 8, canyonBrickMat, hazardMat, heightFn);

    return { spawnPos: new THREE.Vector3(0, 1.8, 4), spawnYaw: 0 };
  }

  update(timeSeconds, dt = 1 / 60, car = null, onBrickShatter = null) {
    for (const pair of this.dynamicPairs) {
      pair.mesh.position.copy(pair.body.interpolatedPosition);
      pair.mesh.quaternion.copy(pair.body.interpolatedQuaternion);
    }
    for (const wall of this.destructibleWalls) {
      wall.update(dt, car, onBrickShatter);
    }
    for (const obs of this.movingObstacles) {
      obs.update(timeSeconds);
    }
    for (const fn of this.scenicUpdaters) {
      fn(timeSeconds);
    }
  }
}
