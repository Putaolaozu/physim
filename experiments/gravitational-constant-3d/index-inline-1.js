const THREE = window.THREE;

// ===== 物理与显示常量 =====
const TRUE_G = 6.6743e-11;
const SCREEN_DISTANCE = 0.8;
const DISPLAY_AMPLIFY = 8;
const DYNAMICS_TIME_SCALE = 1;
const DYNAMICS_INERTIA_SCALE = 0.018;

const state = {
  bigMass: 8,
  smallMassGram: 50,
  distanceCm: 5,
  armCm: 12,
  kappaScale: 2,
  damping: 0.38,
  noise: 1,
  theta: 0,
  omega: 0,
  time: 0,
  running: false,
  sourceSign: 1,
  showForces: true,
  showLaser: true,
  history: [],
};

const $ = (id) => document.getElementById(id);

const controls = {
  bigMass: $("bigMassSlider"),
  smallMass: $("smallMassSlider"),
  distance: $("distanceSlider"),
  arm: $("armSlider"),
  kappa: $("kappaSlider"),
  damping: $("dampingSlider"),
  noise: $("noiseSlider"),
  forces: $("forceToggle"),
  laser: $("laserToggle"),
};

// ===== 工具与物理计算函数 =====
function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function format(value, digits = 2) {
  return Number.isFinite(value) ? value.toFixed(digits) : "--";
}

function superscript(num) {
  const map = {
    "-": "⁻",
    0: "⁰",
    1: "¹",
    2: "²",
    3: "³",
    4: "⁴",
    5: "⁵",
    6: "⁶",
    7: "⁷",
    8: "⁸",
    9: "⁹",
  };
  return String(num)
    .split("")
    .map((ch) => map[ch] ?? ch)
    .join("");
}

function scientific(value, digits = 2) {
  if (!Number.isFinite(value) || value === 0) return "--";
  const exp = Math.floor(Math.log10(Math.abs(value)));
  const mantissa = value / 10 ** exp;
  return mantissa.toFixed(digits) + "×10" + superscript(exp);
}

function params() {
  return {
    M: state.bigMass,
    m: state.smallMassGram / 1000,
    r: state.distanceCm / 100,
    L: state.armCm / 100,
    kappa: state.kappaScale * 1e-7,
  };
}

function physicsValues() {
  const p = params();
  const force = (TRUE_G * p.M * p.m) / (p.r * p.r);
  const torque = state.sourceSign * 2 * force * p.L;
  const thetaEq = torque / p.kappa;
  const inertia = 2 * p.m * p.L * p.L;
  const omega0 = Math.sqrt(p.kappa / Math.max(inertia, 1e-8));
  const spot = 2 * SCREEN_DISTANCE * state.theta;
  const spotEq = 2 * SCREEN_DISTANCE * thetaEq;
  return {
    ...p,
    force,
    torque,
    thetaEq,
    inertia,
    omega0,
    spot,
    spotEq,
  };
}

function measuredGFromTheta(theta) {
  const p = params();
  return (p.kappa * Math.abs(theta) * p.r * p.r) / (2 * p.M * p.m * p.L);
}

function noisyTheta() {
  const relErr = ((Math.random() * 2 - 1) * state.noise) / 100;
  return state.theta * (1 + relErr);
}

// ===== 轨道视角控制器 =====
class OrbitViewController {
  constructor(camera, canvas) {
    this.camera = camera;
    this.canvas = canvas;
    this.target = new THREE.Vector3(0, 0.45, 0);
    this.distance = 4.8;
    this.theta = -0.72;
    this.phi = 1.02;
    this.pointers = new Map();
    this.lastPinchDistance = 0;
    this.update();
    this.bind();
  }

  bind() {
    this.canvas.addEventListener(
      "wheel",
      (ev) => {
        ev.preventDefault();
        const factor = ev.deltaY > 0 ? 1.1 : 0.9;
        this.distance = clamp(this.distance * factor, 2.8, 12);
        this.update();
      },
      { passive: false },
    );

    this.canvas.addEventListener("pointerdown", (ev) => {
      this.canvas.setPointerCapture(ev.pointerId);
      this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    });

    this.canvas.addEventListener("pointermove", (ev) => {
      if (!this.pointers.has(ev.pointerId)) return;
      const prev = this.pointers.get(ev.pointerId);
      this.pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (this.pointers.size === 1) {
        const dx = ev.clientX - prev.x;
        const dy = ev.clientY - prev.y;
        this.theta -= dx * 0.006;
        this.phi = clamp(this.phi + dy * 0.006, 0.32, Math.PI - 0.2);
        this.update();
      } else if (this.pointers.size === 2) {
        const pts = Array.from(this.pointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (this.lastPinchDistance > 0) {
          this.distance = clamp(
            this.distance * (this.lastPinchDistance / dist),
            2.8,
            12,
          );
          this.update();
        }
        this.lastPinchDistance = dist;
      }
    });

    const onUp = (ev) => {
      this.pointers.delete(ev.pointerId);
      if (this.pointers.size < 2) {
        this.lastPinchDistance = 0;
      }
    };
    this.canvas.addEventListener("pointerup", onUp);
    this.canvas.addEventListener("pointercancel", onUp);
  }

  update() {
    const sinPhi = Math.sin(this.phi);
    this.camera.position.set(
      this.target.x + this.distance * sinPhi * Math.sin(this.theta),
      this.target.y + this.distance * Math.cos(this.phi),
      this.target.z + this.distance * sinPhi * Math.cos(this.theta),
    );
    this.camera.lookAt(this.target);
  }

  state() {
    return {
      x: this.camera.position.x,
      y: this.camera.position.y,
      z: this.camera.position.z,
      distance: this.distance,
      theta: this.theta,
      phi: this.phi,
    };
  }
}

// ===== 3D 扭秤渲染引擎 =====
class TorsionBalanceEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setClearColor(0x0b1721, 1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 0.92;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x0b1721, 10, 26);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.01, 100);
    this.view = new OrbitViewController(this.camera, canvas);

    this.world = new THREE.Group();
    this.dynamicGroup = new THREE.Group();
    this.vectorGroup = new THREE.Group();

    this.lightSourcePosition = new THREE.Vector3(1.55, 1.2, -1.7);
    this.rulerX = 1.84;
    this.rulerY = 0.8;
    this.rulerBaseZ = 0.46;

    this.scene.add(this.world, this.dynamicGroup, this.vectorGroup);
    this.lastTime = performance.now();

    this.addLights();
    this.buildStaticWorld();
    this.buildDynamicWorld();

    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
    this.animate(this.lastTime);
  }

  buildStudioEnvironment() {
    const envScene = new THREE.Scene();
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0x1a2a38,
        side: THREE.BackSide,
      }),
    );
    envScene.add(dome);

    const addPanel = (w, h, intensity, x, y, z, colorHex = 0xffffff) => {
      const color = new THREE.Color(colorHex).multiplyScalar(intensity);
      const panel = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      );
      panel.position.set(x, y, z);
      panel.lookAt(0, 0, 0);
      envScene.add(panel);
    };

    addPanel(7, 3.5, 1.5, 6, 6.5, 6.5);
    addPanel(3, 5, 1.2, -7, 4.5, 4.5);
    addPanel(4.5, 4, 1.6, 5, 5.5, -6.5, 0xa8d8ff);
    addPanel(9, 1.2, 0.9, 0, -2.5, -6);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const tex = pmrem.fromScene(envScene, 0.035).texture;
    pmrem.dispose();
    return tex;
  }

  addLights() {
    this.scene.environment = this.buildStudioEnvironment();
    this.scene.environmentIntensity = 0.75;
    this.scene.add(new THREE.HemisphereLight(0xcfe9ff, 0x0b1721, 0.7));

    const dirLight = new THREE.DirectionalLight(0xfff6e5, 3.1);
    dirLight.position.set(-3, 5.5, 4.2);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(2048, 2048);
    dirLight.shadow.radius = 4;
    dirLight.shadow.bias = -0.0004;
    dirLight.shadow.normalBias = 0.02;
    this.scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x70c7ff, 12, 10);
    pointLight.position.set(2.2, 1.2, 2.8);
    this.scene.add(pointLight);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, rect.width);
    const h = Math.max(420, rect.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  clearGroup(group) {
    while (group.children.length) {
      const child = group.children[0];
      group.remove(child);
      child.traverse?.((node) => {
        node.geometry?.dispose?.();
      });
    }
  }

  buildStaticWorld() {
    this.clearGroup(this.world);

    // 地面
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(4.9, 64),
      new THREE.MeshStandardMaterial({
        color: 0x0d1d2b,
        roughness: 0.72,
        metalness: 0.16,
        transparent: true,
        opacity: 0.84,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.world.add(floor);

    // 网格
    const grid = new THREE.GridHelper(7, 28, 0x3b6a8a, 0x1a3345);
    grid.material.transparent = true;
    grid.material.opacity = 0.34;
    this.world.add(grid);

    // 底座与支架
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0xdce8ef,
      roughness: 0.32,
      metalness: 0.62,
    });

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 1.02, 0.12, 48),
      metalMat,
    );
    base.position.y = 0.06;
    base.castShadow = true;
    this.world.add(base);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.045, 2.2, 24),
      metalMat,
    );
    pillar.position.y = 1.16;
    pillar.castShadow = true;
    this.world.add(pillar);

    const topArm = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.045, 0.045),
      metalMat,
    );
    topArm.position.set(0, 2.25, 0);
    topArm.castShadow = true;
    this.world.add(topArm);

    // 刻度尺
    const rulerGroup = new THREE.Group();
    rulerGroup.position.set(this.rulerX, this.rulerY, this.rulerBaseZ);
    const rulerBoard = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.16, 2.44),
      new THREE.MeshStandardMaterial({
        color: 0xf4d0a0,
        roughness: 0.42,
        metalness: 0.06,
      }),
    );
    rulerBoard.castShadow = true;
    rulerGroup.add(rulerBoard);

    const tickMat = new THREE.MeshBasicMaterial({ color: 0x2b3b45 });
    for (let i = -10; i <= 10; i++) {
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.01, 0.012, i % 5 === 0 ? 0.13 : 0.075),
        tickMat,
      );
      tick.position.set(-0.032, 0.088, i * 0.1);
      rulerGroup.add(tick);
    }
    this.world.add(rulerGroup);

    // 光源盒
    const sourceBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.14, 0.18),
      new THREE.MeshStandardMaterial({
        color: 0xff5a3d,
        emissive: 0x4a1008,
        roughness: 0.28,
      }),
    );
    sourceBox.position.copy(this.lightSourcePosition);
    sourceBox.castShadow = true;
    this.world.add(sourceBox);

    // 标签
    this.world.add(
      this.makeLabel("光源", new THREE.Vector3(1.7, 1.33, -1.7), "#ffd7a4"),
    );
    this.world.add(
      this.makeLabel("刻度尺", new THREE.Vector3(1.9, 0.98, 0.46), "#fff1d9"),
    );
    this.world.add(
      this.makeLabel("平面镜 M", new THREE.Vector3(0.1, 1.18, 0.18), "#dff8ff"),
    );
  }

  buildDynamicWorld() {
    this.clearGroup(this.dynamicGroup);
    this.clearGroup(this.vectorGroup);

    const pv = physicsValues();
    const displayAngle = clamp(state.theta * DISPLAY_AMPLIFY, -0.82, 0.82);
    const visualDist = clamp(pv.r * 7.5, 0.34, 0.92);
    const visualArm = clamp(pv.L * 6.5, 0.72, 1.6);
    const beamY = 0.92;

    // 悬丝
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xbad7e8,
      roughness: 0.25,
      metalness: 0.68,
    });
    const wire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 1.34, 16),
      wireMat,
    );
    wire.position.y = 1.59;
    this.dynamicGroup.add(wire);

    // 可旋转扭秤组件
    this.balanceGroup = new THREE.Group();
    this.balanceGroup.rotation.y = displayAngle;
    this.dynamicGroup.add(this.balanceGroup);

    // 横杆
    const rod = new THREE.Mesh(
      new THREE.BoxGeometry(visualArm * 2, 0.035, 0.045),
      new THREE.MeshStandardMaterial({
        color: 0xf4f8fb,
        roughness: 0.22,
        metalness: 0.45,
      }),
    );
    rod.position.y = beamY;
    rod.castShadow = true;
    this.balanceGroup.add(rod);

    // 平面镜
    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.034, 0.3, 0.26),
      new THREE.MeshPhysicalMaterial({
        color: 0xeaf8ff,
        roughness: 0.08,
        metalness: 0.6,
        clearcoat: 0.8,
      }),
    );
    mirror.position.y = beamY;
    mirror.castShadow = true;
    this.balanceGroup.add(mirror);

    // 小球与大球尺寸
    const smallR = clamp(0.08 + pv.m * 0.65, 0.08, 0.17);
    const bigR = clamp(0.18 + pv.M * 0.014, 0.2, 0.44);

    const smallMat = new THREE.MeshPhysicalMaterial({
      color: 0xf6fbff,
      emissive: 0x224b6e,
      emissiveIntensity: 0.14,
      roughness: 0.18,
      metalness: 0.16,
      clearcoat: 0.7,
    });
    const bigMat = new THREE.MeshStandardMaterial({
      color: 0xd5b071,
      emissive: 0x3a2305,
      emissiveIntensity: 0.12,
      roughness: 0.38,
      metalness: 0.36,
    });

    this.smallBalls = [];
    this.bigBalls = [];

    [-1, 1].forEach((side) => {
      const sBall = new THREE.Mesh(
        new THREE.SphereGeometry(smallR, 32, 24),
        smallMat,
      );
      sBall.position.set(side * visualArm, beamY, 0);
      sBall.castShadow = true;
      this.balanceGroup.add(sBall);
      this.smallBalls.push(sBall);

      const bBall = new THREE.Mesh(
        new THREE.SphereGeometry(bigR, 36, 28),
        bigMat,
      );
      bBall.position.set(
        side * visualArm,
        beamY,
        state.sourceSign * side * visualDist,
      );
      bBall.castShadow = true;
      this.dynamicGroup.add(bBall);
      this.bigBalls.push(bBall);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(bigR * 0.15, bigR * 0.25, 0.08, 24),
        new THREE.MeshStandardMaterial({
          color: 0x173141,
          roughness: 0.46,
          metalness: 0.18,
        }),
      );
      pedestal.position.set(
        side * visualArm,
        beamY - bigR - 0.07,
        state.sourceSign * side * visualDist,
      );
      pedestal.castShadow = true;
      this.dynamicGroup.add(pedestal);
    });

    if (state.showForces) {
      this.addForceArrows(visualArm, visualDist, beamY);
    }
    if (state.showLaser) {
      this.addLaser(displayAngle, pv.spot);
    }
  }

  addForceArrows(visualArm, visualDist, beamY) {
    [-1, 1].forEach((side, idx) => {
      const start = new THREE.Vector3();
      this.smallBalls[idx].getWorldPosition(start);
      const end = new THREE.Vector3(
        side * visualArm,
        beamY,
        state.sourceSign * side * visualDist,
      );
      const dir = end.clone().sub(start);
      const len = clamp(dir.length() * 0.58, 0.22, 0.62);
      this.vectorGroup.add(
        new THREE.ArrowHelper(
          dir.normalize(),
          start,
          len,
          0x63d8ff,
          0.1,
          0.055,
        ),
      );
    });
  }

  addLaser(displayAngle, spot) {
    const mirrorPos = new THREE.Vector3(0, 0.92, 0);
    const srcPos = this.lightSourcePosition.clone();
    const spotOffset = clamp(spot * 12.5, -0.62, 0.62);
    const hitPos = new THREE.Vector3(
      this.rulerX - 0.035,
      this.rulerY + 0.08,
      this.rulerBaseZ + spotOffset,
    );

    const points = [srcPos, mirrorPos, hitPos];
    const line = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({
        color: 0xff6b4b,
        transparent: true,
        opacity: 0.86,
      }),
    );
    this.vectorGroup.add(line);
    this.addBeamArrow(srcPos, mirrorPos);
    this.addBeamArrow(mirrorPos, hitPos);

    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xff4d3d }),
    );
    dot.position.copy(hitPos);
    this.vectorGroup.add(dot);
  }

  addBeamArrow(from, to) {
    const dir = to.clone().sub(from);
    const dist = dir.length();
    if (dist <= 0.01) return;
    const mid = from.clone().add(dir.clone().multiplyScalar(0.58));
    this.vectorGroup.add(
      new THREE.ArrowHelper(
        dir.normalize(),
        mid,
        Math.min(0.26, dist * 0.26),
        0xff6b4b,
        0.08,
        0.04,
      ),
    );
  }

  makeLabel(text, position, color = "#ffffff") {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = "700 34px Times New Roman, Songti SC, serif";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 6;
    ctx.fillText(text, 128, 32);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(position);
    sprite.scale.set(0.72, 0.23, 1);
    return sprite;
  }

  stepPhysics(dtRaw) {
    if (!state.running) return;
    const pv = physicsValues();
    const dt = dtRaw * DYNAMICS_TIME_SCALE;
    const effI = pv.inertia * DYNAMICS_INERTIA_SCALE;
    const c = state.damping * 2 * Math.sqrt(pv.kappa * effI);
    const alpha =
      (pv.torque - pv.kappa * state.theta - c * state.omega) /
      Math.max(effI, 1e-9);

    state.omega += alpha * dt;
    state.theta += state.omega * dt;
    state.time += dt;

    if (
      state.history.length === 0 ||
      state.time - state.history[state.history.length - 1].t > 0.08
    ) {
      state.history.push({
        t: state.time,
        theta: state.theta,
        spot: physicsValues().spot,
      });
    }
  }

  animate(now) {
    const dt = Math.min(0.035, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.stepPhysics(dt);
    this.buildDynamicWorld();
    updateReadouts();
    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame((t) => this.animate(t));
  }

  getCanvasStats() {
    const c = this.canvas;
    const sw = Math.min(160, c.width);
    const sh = Math.min(120, c.height);
    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const ctx = off.getContext("2d");
    ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    let nonDark = 0;
    let colorful = 0;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      if (r + g + b > 60) nonDark += 1;
      if (Math.max(r, g, b) - Math.min(r, g, b) > 12) colorful += 1;
    }
    return {
      canvasWidth: c.width,
      canvasHeight: c.height,
      sampledWidth: sw,
      sampledHeight: sh,
      nonDark,
      colorful,
    };
  }
}

// ===== 实时折线图 =====
class Chart {
  constructor(canvas, type) {
    this.canvas = canvas;
    this.type = type;
    this.ctx = canvas.getContext("2d");
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const inPanel = Boolean(this.canvas.closest(".stage-data-panel"));
    this.width = Math.max(inPanel ? 220 : 320, rect.width);
    this.height = Math.max(inPanel ? 122 : 170, rect.height);
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  draw() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.fillRect(0, 0, w, h);

    const pad = { left: 70, right: 18, top: 18, bottom: 34 };
    ctx.strokeStyle = "rgba(16,36,44,0.16)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const gx = pad.left + ((w - pad.left - pad.right) * i) / 5;
      const gy = pad.top + ((h - pad.top - pad.bottom) * i) / 5;
      ctx.beginPath();
      ctx.moveTo(gx, pad.top);
      ctx.lineTo(gx, h - pad.bottom);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(pad.left, gy);
      ctx.lineTo(w - pad.right, gy);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(16,36,44,0.64)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, h - pad.bottom);
    ctx.lineTo(w - pad.right, h - pad.bottom);
    ctx.stroke();

    const data = state.history.length
      ? state.history
      : [{ t: 0, theta: state.theta, spot: physicsValues().spot }];
    const maxT = Math.max(8, data[data.length - 1].t);
    const values = data.map((pt) =>
      this.type === "theta" ? (pt.theta * 180) / Math.PI : pt.spot * 100,
    );
    const maxY = Math.max(0.2, ...values.map((v) => Math.abs(v))) * 1.2;

    const toX = (t) => pad.left + ((w - pad.left - pad.right) * t) / maxT;
    const toY = (v) =>
      h - pad.bottom - ((v + maxY) / (2 * maxY)) * (h - pad.top - pad.bottom);

    ctx.fillStyle = "#5b7078";
    ctx.font = "800 10px Avenir Next, PingFang SC, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (let i = 0; i <= 5; i++) {
      const tv = (maxT * i) / 5;
      ctx.fillText(tv.toFixed(tv >= 10 ? 0 : 1), toX(tv), h - pad.bottom + 6);
    }

    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    for (let i = 0; i <= 5; i++) {
      const yv = maxY - (2 * maxY * i) / 5;
      ctx.fillText(
        yv.toFixed(Math.abs(yv) >= 10 ? 1 : 2),
        pad.left - 7,
        toY(yv),
      );
    }

    ctx.strokeStyle =
      this.type === "theta" ? "rgba(31,104,255,0.95)" : "rgba(255,124,55,0.95)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    data.forEach((pt, idx) => {
      const val =
        this.type === "theta" ? (pt.theta * 180) / Math.PI : pt.spot * 100;
      const x = toX(pt.t);
      const y = toY(val);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = "#5b7078";
    ctx.font = "800 12px Avenir Next, PingFang SC, sans-serif";
    ctx.save();
    ctx.translate(16, pad.top + (h - pad.top - pad.bottom) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.type === "theta" ? "θ / °" : "s / cm", 0, 0);
    ctx.restore();

    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("t / s", w - 42, h - 8);
  }
}

// ===== 简易 LaTeX 公式渲染 =====
function renderLatex(tex, isBlock = false) {
  const el = document.createElement("span");
  el.className = "latex-math" + (isBlock ? " latex-math-display" : "");
  parseLatex(tex).forEach((node) => el.appendChild(node));
  return el;
}

function parseLatex(str) {
  const nodes = [];
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === "\\") {
      const rest = str.slice(i);
      if (rest.startsWith("\\frac")) {
        const res = parseFrac(str, i + 5);
        nodes.push(res.node);
        i = res.end - 1;
        continue;
      }
      const m = rest.match(/^\\[a-zA-Z]+/);
      if (m) {
        nodes.push(textNode(commandMap(m[0])));
        i += m[0].length - 1;
        continue;
      }
    }
    if (ch === "_" || ch === "^") {
      const grp = readGroup(str, i + 1);
      const wrap = document.createElement("span");
      wrap.className = ch === "_" ? "latex-sub" : "latex-sup";
      parseLatex(grp.content).forEach((n) => wrap.appendChild(n));
      nodes.push(wrap);
      i = grp.end - 1;
      continue;
    }
    if (ch === "{" || ch === "}") continue;
    nodes.push(textNode(ch));
  }
  return nodes;
}

function parseFrac(str, idx) {
  const numGrp = readGroup(str, idx);
  const denGrp = readGroup(str, numGrp.end);
  const frac = document.createElement("span");
  frac.className = "latex-frac";
  const num = document.createElement("span");
  num.className = "latex-frac-num";
  const den = document.createElement("span");
  den.className = "latex-frac-den";
  parseLatex(numGrp.content).forEach((n) => num.appendChild(n));
  parseLatex(denGrp.content).forEach((n) => den.appendChild(n));
  frac.append(num, den);
  return { node: frac, end: denGrp.end };
}

function readGroup(str, idx) {
  let i = idx;
  while (str[i] === " ") i++;
  if (str[i] !== "{") {
    return { content: str[i] ?? "", end: i + 1 };
  }
  let depth = 0;
  let content = "";
  for (; i < str.length; i++) {
    const ch = str[i];
    if (ch === "{") {
      depth++;
      if (depth > 1) content += ch;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) return { content, end: i + 1 };
      content += ch;
    } else {
      content += ch;
    }
  }
  return { content, end: str.length };
}

function commandMap(cmd) {
  return (
    {
      "\\theta": "θ",
      "\\kappa": "κ",
      "\\tau": "τ",
      "\\approx": "≈",
      "\\quad": "   ",
      "\\times": "×",
      "\\Delta": "Δ",
      "\\text": "",
    }[cmd] ?? cmd.replace("\\", "")
  );
}

function textNode(text) {
  return document.createTextNode(text);
}

function renderLatexElements() {
  document.querySelectorAll("[data-tex]").forEach((el) => {
    const node = renderLatex(el.dataset.tex, el.dataset.block === "true");
    el.replaceChildren(node);
  });
}

// ===== UI 状态同步与事件绑定 =====
function updateControlLabels() {
  $("bigMassValue").textContent = format(state.bigMass, 1) + " kg";
  $("smallMassValue").textContent = Math.round(state.smallMassGram) + " g";
  $("distanceValue").textContent = format(state.distanceCm, 1) + " cm";
  $("armValue").textContent = format(state.armCm, 1) + " cm";
  $("kappaValue").textContent = format(state.kappaScale, 2) + "×10⁻⁷ N·m/rad";
  $("dampingValue").textContent = format(state.damping, 2);
  $("noiseValue").textContent = format(state.noise, 1) + "%";
}

function updateReadouts() {
  const pv = physicsValues();
  $("forceValue").textContent = scientific(pv.force, 2) + " N";
  $("torqueValue").textContent = scientific(Math.abs(pv.torque), 2) + " N·m";
  $("thetaEqValue").textContent = format((pv.thetaEq * 180) / Math.PI, 3) + "°";
  $("thetaValue").textContent = format((state.theta * 180) / Math.PI, 3) + "°";
  $("spotValue").textContent = format(pv.spot * 100, 2) + " cm";
  $("statusText").textContent = state.running
    ? state.sourceSign > 0
      ? "大球在正向位置"
      : "大球已换向"
    : "等待测量";
  thetaChart.draw();
  spotChart.draw();
}

function syncControls() {
  controls.bigMass.value = state.bigMass;
  controls.smallMass.value = state.smallMassGram;
  controls.distance.value = state.distanceCm;
  controls.arm.value = state.armCm;
  controls.kappa.value = state.kappaScale;
  controls.damping.value = state.damping;
  controls.noise.value = state.noise;
  controls.forces.checked = state.showForces;
  controls.laser.checked = state.showLaser;
  updateControlLabels();
}

function resetMotion({ clearAngle = true } = {}) {
  if (clearAngle) state.theta = 0;
  state.omega = 0;
  state.time = 0;
  state.history = [{ t: 0, theta: state.theta, spot: physicsValues().spot }];
}

function handleParameterChange() {
  resetMotion({ clearAngle: false });
  updateControlLabels();
}

renderLatexElements();
const thetaChart = new Chart($("thetaChart"), "theta");
const spotChart = new Chart($("spotChart"), "spot");
const engine = new TorsionBalanceEngine($("sceneCanvas"));

resetMotion();
syncControls();
updateReadouts();

controls.bigMass.addEventListener("input", (e) => {
  state.bigMass = Number(e.target.value);
  handleParameterChange();
});
controls.smallMass.addEventListener("input", (e) => {
  state.smallMassGram = Number(e.target.value);
  handleParameterChange();
});
controls.distance.addEventListener("input", (e) => {
  state.distanceCm = Number(e.target.value);
  handleParameterChange();
});
controls.arm.addEventListener("input", (e) => {
  state.armCm = Number(e.target.value);
  handleParameterChange();
});
controls.kappa.addEventListener("input", (e) => {
  state.kappaScale = Number(e.target.value);
  handleParameterChange();
});
controls.damping.addEventListener("input", (e) => {
  state.damping = Number(e.target.value);
  updateControlLabels();
});
controls.noise.addEventListener("input", (e) => {
  state.noise = Number(e.target.value);
  updateControlLabels();
});
controls.forces.addEventListener("change", (e) => {
  state.showForces = e.target.checked;
});
controls.laser.addEventListener("change", (e) => {
  state.showLaser = e.target.checked;
});

$("runButton").addEventListener("click", () => {
  state.running = true;
});
$("swapButton").addEventListener("click", () => {
  state.sourceSign *= -1;
  state.running = true;
});
$("resetButton").addEventListener("click", () => {
  state.running = false;
  state.sourceSign = 1;
  resetMotion();
  updateReadouts();
});
$("readButton").addEventListener("click", () => {
  const gMeasured = measuredGFromTheta(noisyTheta());
  $("measuredValue").textContent = scientific(gMeasured, 3) + " N·m²/kg²";
});

window.gravitationDebug = {
  getCameraState: () => engine.view.state(),
  getCanvasStats: () => engine.getCanvasStats(),
  getPhysicsState: () => ({
    ...physicsValues(),
    theta: state.theta,
    sourceSign: state.sourceSign,
  }),
  getHistoryInfo: () => ({
    length: state.history.length,
    firstTime: state.history[0]?.t ?? 0,
    lastTime: state.history[state.history.length - 1]?.t ?? 0,
  }),
};
