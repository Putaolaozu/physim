const THREE = window.THREE;
const OrbitControls = window.THREE.OrbitControls;

// ===== DOM 引用 =====
const container = document.getElementById("canvas-container");
const speedSlider = document.getElementById("speedSlider");
const speedValEl = document.getElementById("speedVal");
const btnPause = document.getElementById("btnPause");
const btnReset = document.getElementById("btnReset");
const btnTrails = document.getElementById("btnTrails");
const btnMode = document.getElementById("btnMode");
const titleHint = document.getElementById("titleHint");

// ===== 全局状态 =====
let currentMode = "geocentric"; // "geocentric" | "heliocentric"
let speedMultiplier = 1;
let paused = false;
let showTrails = true;
let simulationTime = 0;

// ===== 场景与渲染器 =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000010);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
container.appendChild(renderer.domElement);

// ===== 相机与轨道控制器 =====
const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.3,
  150,
);
camera.position.set(16, 12, 18);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2;
controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI * 0.82;
controls.mouseButtons = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.PAN,
  RIGHT: THREE.MOUSE.PAN,
};
controls.update();

// ===== 灯光 =====
const ambientLight = new THREE.AmbientLight(0x222238, 0.9);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0x445577, 0x111122, 0.5);
scene.add(hemiLight);

const sunPointLight = new THREE.PointLight(0xfff0d0, 2.5, 60, 0.5);
sunPointLight.castShadow = true;
sunPointLight.shadow.mapSize.width = 1024;
sunPointLight.shadow.mapSize.height = 1024;
sunPointLight.shadow.camera.near = 0.2;
sunPointLight.shadow.camera.far = 30;
sunPointLight.shadow.bias = -0.0002;
sunPointLight.shadow.normalBias = 0.01;
scene.add(sunPointLight);

const sunSoftLight = new THREE.PointLight(0xffe0b0, 1.5, 40, 2);
scene.add(sunSoftLight);

// ===== 星空背景 =====
function createStarField() {
  const starCount = 1200;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 16 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color: 0xddddff,
    size: 0.05,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geometry, material);
}
scene.add(createStarField());

// ===== 动态对象管理 =====
const dynamicGroup = new THREE.Group();
scene.add(dynamicGroup);

let cleanupList = [];
let trailDataMap = new Map();
let planetMeshes = new Map();
let activePivots = {};

function registerCleanup(obj) {
  cleanupList.push(obj);
  return obj;
}

function disposeObject(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry && child.geometry !== obj.geometry) {
      child.geometry.dispose();
    }
    if (child.material) {
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material.dispose();
      }
    }
  });
  if (obj.geometry) obj.geometry.dispose();
  if (obj.material) obj.material.dispose();
}

function clearDynamicGroup() {
  while (dynamicGroup.children.length) {
    const child = dynamicGroup.children[0];
    dynamicGroup.remove(child);
    disposeObject(child);
  }
  cleanupList.forEach(disposeObject);
  cleanupList = [];
  trailDataMap.clear();
  planetMeshes.clear();
  activePivots = {};
  simulationTime = 0;
}

// ===== 贴图加载与程序化生成 =====
const textureLoader = new THREE.TextureLoader();
const textureCache = new Map();
const fallbackCache = new Map();
const textureURLs = {
  earth: window.planetTextures["earth_atmos_2048.jpg"],
};

function createProceduralTexture(name, size = 512) {
  const key = "proc_" + name;
  if (fallbackCache.has(key)) return fallbackCache.get(key);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (name === "sun") {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.02,
      size / 2,
      size / 2,
      size * 0.5,
    );
    grad.addColorStop(0, "#fffde0");
    grad.addColorStop(0.15, "#fff9a0");
    grad.addColorStop(0.35, "#ffd840");
    grad.addColorStop(0.6, "#ff9900");
    grad.addColorStop(0.85, "#e05500");
    grad.addColorStop(1, "#b03000");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = `rgba(180,80,10,${Math.random() * 0.5 + 0.15})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * size,
        Math.random() * size,
        Math.random() * size * 0.04 + 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(255,255,220,${Math.random() * 0.4 + 0.1})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * size,
        Math.random() * size,
        Math.random() * size * 0.03 + 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  } else if (name === "earth") {
    ctx.fillStyle = "#2255aa";
    ctx.fillRect(0, 0, size, size);
    const continents = [
      { cx: 0.28, cy: 0.35, rx: 0.22, ry: 0.28, rot: 0.2, color: "#3d8b30" },
      { cx: 0.65, cy: 0.3, rx: 0.18, ry: 0.32, rot: -0.1, color: "#4a9a2e" },
      { cx: 0.48, cy: 0.68, rx: 0.26, ry: 0.18, rot: 0.4, color: "#5daa38" },
      { cx: 0.18, cy: 0.65, rx: 0.14, ry: 0.22, rot: -0.3, color: "#8c6a3c" },
      { cx: 0.78, cy: 0.68, rx: 0.16, ry: 0.15, rot: 0.5, color: "#a08040" },
      { cx: 0.5, cy: 0.45, rx: 0.12, ry: 0.14, rot: 0.1, color: "#6b9a2a" },
    ];
    continents.forEach((c) => {
      ctx.save();
      ctx.translate(c.cx * size, c.cy * size);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.rx * size, c.ry * size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.35 + 0.1})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * size,
        Math.random() * size,
        Math.random() * size * 0.05 + 4,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  } else if (name === "mercury") {
    ctx.fillStyle = "#b0b6be";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 260; i++) {
      const shade = 70 + Math.random() * 120;
      ctx.fillStyle = `rgba(${shade},${shade + 5},${shade + 10},0.75)`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * size,
        Math.random() * size,
        Math.random() * size * 0.035 + 1.5,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  } else if (name === "mars") {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, "#d85030");
    grad.addColorStop(0.4, "#c04020");
    grad.addColorStop(0.7, "#b0351a");
    grad.addColorStop(1, "#902810");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = `rgba(40,8,0,${Math.random() * 0.45 + 0.2})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * size,
        Math.random() * size,
        Math.random() * size * 0.06 + 2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = "rgba(255,245,230,0.5)";
    ctx.beginPath();
    ctx.ellipse(
      size * 0.5,
      size * 0.06,
      size * 0.38,
      size * 0.1,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = "rgba(255,245,230,0.4)";
    ctx.beginPath();
    ctx.ellipse(
      size * 0.5,
      size * 0.94,
      size * 0.34,
      size * 0.09,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  fallbackCache.set(key, texture);
  return texture;
}

function loadRealTextureAsync(name, material) {
  const url = textureURLs[name];
  if (!url) return;
  textureLoader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.needsUpdate = true;
      textureCache.set(name, tex);
    },
    undefined,
    () => {},
  );
}

function getPlanetTexture(name) {
  if (textureCache.has(name)) return textureCache.get(name);
  return createProceduralTexture(name);
}

// ===== 天体与辅助元素创建 =====
function createPlanetMesh(name, radius) {
  const group = new THREE.Group();
  const geometry = new THREE.SphereGeometry(radius, 48, 36);
  const texture = getPlanetTexture(name);
  const material =
    name === "sun"
      ? new THREE.MeshBasicMaterial({ map: texture })
      : new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.85,
          metalness: 0.03,
          color: 0xffffff,
        });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  loadRealTextureAsync(name, material);
  group.userData = { name, radius, material };
  return group;
}

function createLabelSprite(text, color = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.font = "bold 42px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 32);

  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.2, 0.55, 1);
  return sprite;
}

function createTrailData(maxPoints = 600) {
  return { positions: [], maxPoints, line: null };
}

function createTrailLine(color, maxPoints = 600) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(maxPoints * 3);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setDrawRange(0, 0);
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  const line = new THREE.Line(geometry, material);
  line.frustumCulled = false;
  return line;
}

function addTrailPoint(trailData, point) {
  if (!showTrails) return;
  trailData.positions.push({ x: point.x, y: point.y, z: point.z });
  if (trailData.positions.length > trailData.maxPoints) {
    trailData.positions.shift();
  }
}

function updateTrailGeometry(trailData) {
  if (!trailData.line) return;
  const geometry = trailData.line.geometry;
  const array = geometry.attributes.position.array;
  const count = trailData.positions.length;
  for (let i = 0; i < count; i++) {
    const pt = trailData.positions[i];
    const idx = i * 3;
    array[idx] = pt.x;
    array[idx + 1] = pt.y;
    array[idx + 2] = pt.z;
  }
  geometry.attributes.position.needsUpdate = true;
  geometry.setDrawRange(0, count);
}

function clearTrailData(trailData) {
  trailData.positions = [];
  if (trailData.line) {
    trailData.line.geometry.setDrawRange(0, 0);
  }
}

function createDashedRingXZ(
  radius,
  color,
  dashSize = 0.5,
  gapSize = 0.35,
  opacity = 0.5,
) {
  const segments = 180;
  const points = [];
  for (let i = 0; i <= segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    points.push(
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
    );
  }
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color,
    dashSize,
    gapSize,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const ring = new THREE.Line(geometry, material);
  ring.computeLineDistances();
  return ring;
}

// ===== 构建地心说场景 =====
function buildGeocentricScene() {
  clearDynamicGroup();

  const earth = createPlanetMesh("earth", 0.24);
  earth.position.set(0, 0, 0);
  dynamicGroup.add(earth);
  planetMeshes.set("earth", earth);

  const earthLabel = createLabelSprite("地球", "#c8e0ff");
  earthLabel.position.set(0, 0.38, 0);
  earth.add(earthLabel);

  const sunCfg = {
    deferentR: 4.5,
    deferentP: 11,
    deferentA: Math.PI * 0.25,
    epiR: 0,
    size: 0.42,
    name: "sun",
    trailColor: 0xffaa00,
  };
  const mercuryCfg = {
    deferentR: 2.8,
    deferentP: 7.5,
    deferentA: Math.PI * 0.7,
    epiR: 1,
    epiP: 2.2,
    epiA: Math.PI * 0.3,
    size: 0.15,
    name: "mercury",
    trailColor: 0xaaaaaa,
  };
  const marsCfg = {
    deferentR: 6.2,
    deferentP: 19,
    deferentA: Math.PI * 1.35,
    epiR: 1.7,
    epiP: 6.5,
    epiA: Math.PI * 0.8,
    size: 0.24,
    name: "mars",
    trailColor: 0xd84c2c,
  };

  buildGeoBody(sunCfg, false);
  buildGeoBody(mercuryCfg, true);
  buildGeoBody(marsCfg, true);
}

function buildGeoBody(cfg, hasEpicycle) {
  const name = cfg.name;
  const displayName =
    name === "sun" ? "太阳" : name === "mercury" ? "水星" : "火星";

  const deferentRing = createDashedRingXZ(cfg.deferentR, cfg.trailColor);
  dynamicGroup.add(registerCleanup(deferentRing));

  const deferentPivot = new THREE.Object3D();
  deferentPivot.rotation.y = cfg.deferentA;
  dynamicGroup.add(deferentPivot);
  registerCleanup(deferentPivot);

  if (!hasEpicycle) {
    const planetGroup = createPlanetMesh(name, cfg.size);
    planetGroup.position.set(cfg.deferentR, 0, 0);
    deferentPivot.add(planetGroup);
    planetMeshes.set(name, planetGroup);

    const label = createLabelSprite(displayName);
    label.position.set(0, cfg.size + 0.4, 0);
    planetGroup.add(label);

    const trailData = createTrailData();
    const trailLine = createTrailLine(cfg.trailColor);
    dynamicGroup.add(trailLine);
    trailData.line = trailLine;
    trailDataMap.set(name, trailData);
    registerCleanup(trailLine);

    activePivots[name] = {
      deferentPivot,
      epicyclePivot: null,
      cfg,
      planetGroup,
      trailData,
    };
  } else {
    const epicycleRing = createDashedRingXZ(
      cfg.epiR,
      cfg.trailColor,
      0.3,
      0.5,
      0.35,
    );
    epicycleRing.position.set(cfg.deferentR, 0, 0);
    deferentPivot.add(epicycleRing);
    registerCleanup(epicycleRing);

    const epicyclePivot = new THREE.Object3D();
    epicyclePivot.position.set(cfg.deferentR, 0, 0);
    epicyclePivot.rotation.y = cfg.epiA;
    deferentPivot.add(epicyclePivot);
    registerCleanup(epicyclePivot);

    const planetGroup = createPlanetMesh(name, cfg.size);
    planetGroup.position.set(cfg.epiR, 0, 0);
    epicyclePivot.add(planetGroup);
    planetMeshes.set(name, planetGroup);

    const label = createLabelSprite(displayName);
    label.position.set(0, cfg.size + 0.4, 0);
    planetGroup.add(label);

    const trailData = createTrailData();
    const trailLine = createTrailLine(cfg.trailColor);
    dynamicGroup.add(trailLine);
    trailData.line = trailLine;
    trailDataMap.set(name, trailData);
    registerCleanup(trailLine);

    activePivots[name] = {
      deferentPivot,
      epicyclePivot,
      cfg,
      planetGroup,
      trailData,
    };
  }
}

// ===== 构建日心说场景 =====
function buildHeliocentricScene() {
  clearDynamicGroup();

  const sun = createPlanetMesh("sun", 0.6);
  sun.position.set(0, 0, 0);
  dynamicGroup.add(sun);
  planetMeshes.set("sun", sun);

  const sunLabel = createLabelSprite("太阳");
  sunLabel.position.set(0, 0.85, 0);
  sun.add(sunLabel);

  const planets = [
    {
      name: "earth",
      display: "地球",
      orbitR: 5,
      period: 16,
      angle: Math.PI * 0.2,
      size: 0.24,
      trailColor: 0x5b9ed4,
    },
    {
      name: "mercury",
      display: "水星",
      orbitR: 2.2,
      period: 5.5,
      angle: Math.PI * 0.9,
      size: 0.15,
      trailColor: 0xaaaaaa,
    },
    {
      name: "mars",
      display: "火星",
      orbitR: 7.2,
      period: 22,
      angle: Math.PI * 1.6,
      size: 0.24,
      trailColor: 0xd84c2c,
    },
  ];

  planets.forEach((cfg) => {
    const orbitRing = createDashedRingXZ(cfg.orbitR, cfg.trailColor);
    dynamicGroup.add(registerCleanup(orbitRing));

    const orbitPivot = new THREE.Object3D();
    orbitPivot.rotation.y = cfg.angle;
    dynamicGroup.add(orbitPivot);
    registerCleanup(orbitPivot);

    const planetGroup = createPlanetMesh(cfg.name, cfg.size);
    planetGroup.position.set(cfg.orbitR, 0, 0);
    orbitPivot.add(planetGroup);
    planetMeshes.set(cfg.name, planetGroup);

    const label = createLabelSprite(cfg.display);
    label.position.set(0, cfg.size + 0.4, 0);
    planetGroup.add(label);

    const trailData = createTrailData();
    const trailLine = createTrailLine(cfg.trailColor);
    dynamicGroup.add(trailLine);
    trailData.line = trailLine;
    trailDataMap.set(cfg.name, trailData);
    registerCleanup(trailLine);

    activePivots[cfg.name] = {
      orbitPivot,
      cfg,
      planetGroup,
      trailData,
    };
  });
}

// ===== 仿真更新与动画循环 =====
function getPlanetWorldPos(name) {
  const mesh = planetMeshes.get(name);
  if (!mesh) return new THREE.Vector3(0, 0, 0);
  const pos = new THREE.Vector3();
  mesh.getWorldPosition(pos);
  return pos;
}

function updateSimulation(dt) {
  if (paused) return;
  const scaledDt = dt * speedMultiplier;
  simulationTime += scaledDt;

  if (currentMode === "geocentric") {
    if (activePivots.sun) {
      activePivots.sun.deferentPivot.rotation.y +=
        ((2 * Math.PI) / activePivots.sun.cfg.deferentP) * scaledDt;
    }
    if (activePivots.mercury) {
      activePivots.mercury.deferentPivot.rotation.y +=
        ((2 * Math.PI) / activePivots.mercury.cfg.deferentP) * scaledDt;
      if (activePivots.mercury.epicyclePivot) {
        activePivots.mercury.epicyclePivot.rotation.y +=
          ((2 * Math.PI) / activePivots.mercury.cfg.epiP) * scaledDt;
      }
    }
    if (activePivots.mars) {
      activePivots.mars.deferentPivot.rotation.y +=
        ((2 * Math.PI) / activePivots.mars.cfg.deferentP) * scaledDt;
      if (activePivots.mars.epicyclePivot) {
        activePivots.mars.epicyclePivot.rotation.y +=
          ((2 * Math.PI) / activePivots.mars.cfg.epiP) * scaledDt;
      }
    }
  } else {
    for (const name of ["earth", "mercury", "mars"]) {
      if (activePivots[name]) {
        activePivots[name].orbitPivot.rotation.y +=
          ((2 * Math.PI) / activePivots[name].cfg.period) * scaledDt;
      }
    }
  }
}

function recordTrails() {
  if (!showTrails) return;
  const names =
    currentMode === "geocentric"
      ? ["sun", "mercury", "mars"]
      : ["earth", "mercury", "mars"];
  names.forEach((name) => {
    const trail = trailDataMap.get(name);
    if (trail) addTrailPoint(trail, getPlanetWorldPos(name));
  });
}

function updateAllTrails() {
  trailDataMap.forEach((trail) => updateTrailGeometry(trail));
}

function updateSunLight() {
  const sunPos = getPlanetWorldPos("sun");
  sunPointLight.position.copy(sunPos);
  sunSoftLight.position.copy(sunPos);
}

let lastTime = null;
let trailCounter = 0;

function animate(now) {
  requestAnimationFrame(animate);
  if (lastTime === null) lastTime = now;
  let dt = (now - lastTime) / 1000;
  if (dt > 0.25) dt = 0.25;
  if (dt <= 0) dt = 0.016;
  lastTime = now;

  updateSimulation(dt);
  updateSunLight();

  trailCounter++;
  if (trailCounter >= 2) {
    recordTrails();
    trailCounter = 0;
  }

  updateAllTrails();
  controls.update();
  renderer.render(scene, camera);
}

// ===== 模式切换与重置 =====
function switchMode() {
  currentMode = currentMode === "geocentric" ? "heliocentric" : "geocentric";
  if (currentMode === "geocentric") {
    btnMode.textContent = "☀️ 日心说";
    titleHint.textContent = "🌍 托勒密地心说 · 本轮与均轮";
    buildGeocentricScene();
  } else {
    btnMode.textContent = "🌍 地心说";
    titleHint.textContent = "☀️ 日心说 · 哥白尼体系";
    buildHeliocentricScene();
  }
  paused = false;
  btnPause.textContent = "⏯ 暂停";
  speedMultiplier = 1;
  speedSlider.value = "1";
  speedValEl.textContent = "1×";
  lastTime = null;
  trailCounter = 0;
  updateSunLight();
}

function resetCurrentMode() {
  if (currentMode === "geocentric") buildGeocentricScene();
  else buildHeliocentricScene();
  paused = false;
  btnPause.textContent = "⏯ 暂停";
  speedMultiplier = 1;
  speedSlider.value = "1";
  speedValEl.textContent = "1×";
  lastTime = null;
  trailCounter = 0;
  updateSunLight();
}

// ===== 事件绑定 =====
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

speedSlider.addEventListener("input", () => {
  speedMultiplier = parseFloat(speedSlider.value);
  speedValEl.textContent = speedMultiplier.toFixed(1) + "×";
  if (speedMultiplier < 0.01 && !paused) {
    paused = true;
    btnPause.textContent = "▶ 播放";
  } else if (paused && speedMultiplier > 0) {
    paused = false;
    btnPause.textContent = "⏯ 暂停";
  }
});

btnPause.addEventListener("click", () => {
  paused = !paused;
  btnPause.textContent = paused ? "▶ 播放" : "⏯ 暂停";
  if (!paused && speedMultiplier < 0.01) {
    speedMultiplier = 1;
    speedSlider.value = "1";
    speedValEl.textContent = "1×";
  }
  lastTime = null;
});

btnReset.addEventListener("click", resetCurrentMode);

btnTrails.addEventListener("click", () => {
  showTrails = !showTrails;
  btnTrails.classList.toggle("active-btn", showTrails);
  btnTrails.textContent = showTrails ? "✨ 轨迹" : "◇ 轨迹关";
  trailDataMap.forEach((trail) => clearTrailData(trail));
  trailCounter = 0;
});

btnMode.addEventListener("click", switchMode);

window.addEventListener("keydown", (e) => {
  switch (e.key.toLowerCase()) {
    case " ":
      e.preventDefault();
      btnPause.click();
      break;
    case "r":
      if (!e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        btnReset.click();
      }
      break;
    case "t":
      if (!e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        btnTrails.click();
      }
      break;
    case "m":
      if (!e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        switchMode();
      }
      break;
    case "arrowright":
      e.preventDefault();
      speedMultiplier = Math.min(4, speedMultiplier + 0.25);
      speedSlider.value = speedMultiplier;
      speedValEl.textContent = speedMultiplier.toFixed(1) + "×";
      if (speedMultiplier > 0 && paused) {
        paused = false;
        btnPause.textContent = "⏯ 暂停";
        lastTime = null;
      }
      break;
    case "arrowleft":
      e.preventDefault();
      speedMultiplier = Math.max(0, speedMultiplier - 0.25);
      speedSlider.value = speedMultiplier;
      speedValEl.textContent = speedMultiplier.toFixed(1) + "×";
      if (speedMultiplier < 0.01 && !paused) {
        paused = true;
        btnPause.textContent = "▶ 播放";
      }
      break;
  }
});

// ===== 初始化 =====
function init() {
  currentMode = "geocentric";
  buildGeocentricScene();
  updateSunLight();
  btnMode.textContent = "☀️ 日心说";
  titleHint.textContent = "🌍 托勒密地心说 · 本轮与均轮";
  btnTrails.classList.add("active-btn");
  btnTrails.textContent = "✨ 轨迹";
  speedSlider.value = "1";
  speedValEl.textContent = "1×";
  btnPause.textContent = "⏯ 暂停";
  paused = false;
  showTrails = true;
  lastTime = null;
  trailCounter = 0;
  requestAnimationFrame(animate);
}

init();
