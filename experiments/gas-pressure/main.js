const THREE = window.THREE;
const OrbitControls = THREE.OrbitControls;

// ==================== 配置常量 ====================
const CONFIG = {
  backgroundColor: 0xf4f9ff,
  boxColor: 0x4a90e2,
  moleculeColor: 0x2196f3,
  moleculeEmissive: 0x0d47a1,
  moleculeRadius: 0.22,
  baseSpeed: 0.04,
  wallBounceMargin: 0.1,
  defaultN: 150,
  defaultT: 1.5,
  defaultVolume: 1000, // 默认边长 10 -> V = 10^3 = 1000
  minVolume: 216, // 边长 6
  maxVolume: 4913, // 边长 15
  pressureMax: 2.0,
};

// ==================== 场景、相机与渲染器 ====================
const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.backgroundColor);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(18, 14, 22);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const canvasContainer = document.getElementById("canvas-container");
canvasContainer.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = false;
controls.maxPolarAngle = Math.PI / 2;

// ==================== 光照设置 ====================
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
dirLight.position.set(15, 25, 20);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
scene.add(dirLight);

const backLight = new THREE.DirectionalLight(0x90caf9, 0.4);
backLight.position.set(-15, -10, -15);
scene.add(backLight);

const pointLight = new THREE.PointLight(0x64b5f6, 0.6, 50);
pointLight.position.set(0, 8, 0);
scene.add(pointLight);

// ==================== 容器与网格 ====================
let currentVolume = CONFIG.defaultVolume;
let boxSize = Math.cbrt(currentVolume);
let halfSize = boxSize / 2;

// 基准压强标定：默认 N=150, T=1.5, V=1000 时 p ≈ 0.225
const BASE_DENSITY = CONFIG.defaultN / CONFIG.defaultVolume;
const PRESSURE_SCALE = 0.225 / (BASE_DENSITY * CONFIG.defaultT);

const boxMaterial = new THREE.MeshBasicMaterial({
  color: CONFIG.boxColor,
  transparent: true,
  opacity: 0.02,
  side: THREE.DoubleSide,
  depthWrite: false,
});
let boxMesh = new THREE.Mesh(
  new THREE.BoxGeometry(boxSize, boxSize, boxSize),
  boxMaterial,
);
scene.add(boxMesh);

const lineMaterial = new THREE.LineBasicMaterial({
  color: CONFIG.boxColor,
  transparent: true,
  opacity: 0.6,
});
let edgeLines = new THREE.LineSegments(
  new THREE.EdgesGeometry(boxMesh.geometry),
  lineMaterial,
);
scene.add(edgeLines);

const cornerGeometry = new THREE.SphereGeometry(0.08, 16, 16);
const cornerMaterial = new THREE.MeshBasicMaterial({
  color: CONFIG.boxColor,
  transparent: true,
  opacity: 0.7,
});
const CORNER_SIGNS = [
  [-1, -1, -1],
  [1, -1, -1],
  [-1, 1, -1],
  [1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [-1, 1, 1],
  [1, 1, 1],
];
const cornerMeshes = CORNER_SIGNS.map(([sx, sy, sz]) => {
  const mesh = new THREE.Mesh(cornerGeometry, cornerMaterial);
  mesh.position.set(sx * halfSize, sy * halfSize, sz * halfSize);
  scene.add(mesh);
  return mesh;
});

const gridHelper = new THREE.GridHelper(30, 30, 0x90caf9, 0xe1eef7);
gridHelper.position.y = -halfSize - 0.05;
gridHelper.material.transparent = true;
gridHelper.material.opacity = 0.2;
scene.add(gridHelper);

// ==================== 分子粒子系统 ====================
const sphereGeo = new THREE.SphereGeometry(CONFIG.moleculeRadius, 16, 16);
const sphereMat = new THREE.MeshPhysicalMaterial({
  color: CONFIG.moleculeColor,
  emissive: CONFIG.moleculeEmissive,
  emissiveIntensity: 0.4,
  metalness: 0.2,
  roughness: 0.2,
  clearcoat: 1,
  clearcoatRoughness: 0.1,
  transparent: true,
  opacity: 0.95,
});

let spheresMesh = null;
let positions = [];
let velocities = [];
let currentN = CONFIG.defaultN;
let currentT = CONFIG.defaultT;

function randomVelocity(temperature) {
  const speed = CONFIG.baseSpeed * temperature;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  return new THREE.Vector3(
    Math.sin(phi) * Math.cos(theta) * speed,
    Math.sin(phi) * Math.sin(theta) * speed,
    Math.cos(phi) * speed,
  );
}

function generateParticles(count, temperature) {
  if (spheresMesh) {
    scene.remove(spheresMesh);
    spheresMesh.dispose();
  }

  spheresMesh = new THREE.InstancedMesh(sphereGeo, sphereMat, count);
  scene.add(spheresMesh);

  positions = [];
  velocities = [];

  const matrix = new THREE.Matrix4();
  const spawnSpan = boxSize * 0.8;

  for (let i = 0; i < count; i++) {
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * spawnSpan,
      (Math.random() - 0.5) * spawnSpan,
      (Math.random() - 0.5) * spawnSpan,
    );
    positions.push(pos);
    velocities.push(randomVelocity(temperature));

    matrix.makeTranslation(pos.x, pos.y, pos.z);
    spheresMesh.setMatrixAt(i, matrix);
  }

  spheresMesh.instanceMatrix.needsUpdate = true;
}

function adjustSpeedByTemperature(newT) {
  if (!velocities.length || currentT === 0) return;
  const ratio = newT / currentT;
  velocities.forEach((v) => v.multiplyScalar(ratio));
  currentT = newT;
}

function clampParticlesToContainer() {
  const limit = Math.max(0.5, halfSize - CONFIG.moleculeRadius);
  const matrix = new THREE.Matrix4();

  for (let i = 0; i < positions.length; i++) {
    const p = positions[i];
    p.x = THREE.MathUtils.clamp(p.x, -limit, limit);
    p.y = THREE.MathUtils.clamp(p.y, -limit, limit);
    p.z = THREE.MathUtils.clamp(p.z, -limit, limit);

    if (spheresMesh) {
      matrix.makeTranslation(p.x, p.y, p.z);
      spheresMesh.setMatrixAt(i, matrix);
    }
  }
  if (spheresMesh) {
    spheresMesh.instanceMatrix.needsUpdate = true;
  }
}

function setContainerVolume(newVolume) {
  currentVolume = THREE.MathUtils.clamp(
    newVolume,
    CONFIG.minVolume,
    CONFIG.maxVolume,
  );
  boxSize = Math.cbrt(currentVolume);
  halfSize = boxSize / 2;

  // 重建立方体与线框几何体
  const nextBoxGeo = new THREE.BoxGeometry(boxSize, boxSize, boxSize);
  boxMesh.geometry.dispose();
  boxMesh.geometry = nextBoxGeo;

  const nextEdgesGeo = new THREE.EdgesGeometry(nextBoxGeo);
  edgeLines.geometry.dispose();
  edgeLines.geometry = nextEdgesGeo;

  // 更新 8 个顶点标记与网格高度
  CORNER_SIGNS.forEach(([sx, sy, sz], idx) => {
    cornerMeshes[idx].position.set(sx * halfSize, sy * halfSize, sz * halfSize);
  });
  gridHelper.position.y = -halfSize - 0.05;

  // 防止缩小体积后分子留在容器外
  clampParticlesToContainer();
}

// ==================== 压强仪表盘绘制 ====================
const gaugeCanvas = document.getElementById("gauge-canvas");
const gaugeCtx = gaugeCanvas.getContext("2d");

function drawGauge(pressure) {
  const width = gaugeCanvas.width;
  const height = gaugeCanvas.height;
  const cx = width / 2;
  const cy = height * 0.62;
  const radius = 58;

  gaugeCtx.clearRect(0, 0, width, height);

  // 背景圆弧
  const startAngle = -Math.PI * 1.15;
  const endAngle = Math.PI * 0.15;
  const totalSweep = endAngle - startAngle;

  gaugeCtx.beginPath();
  gaugeCtx.arc(cx, cy, radius, startAngle, endAngle);
  gaugeCtx.fillStyle = "#F8FBFF";
  gaugeCtx.fill();
  gaugeCtx.strokeStyle = "#E1EEF7";
  gaugeCtx.lineWidth = 10;
  gaugeCtx.stroke();

  // 刻度线
  const totalTicks = 20;
  for (let i = 0; i <= totalTicks; i++) {
    const ratio = i / totalTicks;
    const angle = startAngle + ratio * totalSweep;
    const isMajor = i % 5 === 0;
    const innerR = radius - (isMajor ? 14 : 8);
    const outerR = radius + 2;

    gaugeCtx.beginPath();
    gaugeCtx.moveTo(
      cx + Math.cos(angle) * innerR,
      cy + Math.sin(angle) * innerR,
    );
    gaugeCtx.lineTo(
      cx + Math.cos(angle) * outerR,
      cy + Math.sin(angle) * outerR,
    );
    gaugeCtx.strokeStyle = isMajor ? "#4A90E2" : "#B8D4F0";
    gaugeCtx.lineWidth = isMajor ? 2.5 : 1.5;
    gaugeCtx.stroke();

    if (isMajor) {
      const labelVal = (ratio * CONFIG.pressureMax).toFixed(1);
      const labelR = radius - 26;
      gaugeCtx.font = "bold 11px Arial";
      gaugeCtx.fillStyle = "#4A90E2";
      gaugeCtx.textAlign = "center";
      gaugeCtx.fillText(
        labelVal,
        cx + Math.cos(angle) * labelR,
        cy + Math.sin(angle) * labelR + 4,
      );
    }
  }

  // 指针
  const clampedRatio = THREE.MathUtils.clamp(
    pressure / CONFIG.pressureMax,
    0,
    1,
  );
  const needleAngle = startAngle + clampedRatio * totalSweep;
  const needleLength = radius - 10;

  gaugeCtx.beginPath();
  gaugeCtx.moveTo(cx, cy);
  gaugeCtx.lineTo(
    cx + Math.cos(needleAngle) * needleLength,
    cy + Math.sin(needleAngle) * needleLength,
  );
  gaugeCtx.strokeStyle = "#4A90E2";
  gaugeCtx.lineWidth = 4;
  gaugeCtx.lineCap = "round";
  gaugeCtx.stroke();

  // 中心轴帽
  gaugeCtx.beginPath();
  gaugeCtx.arc(cx, cy, 7, 0, Math.PI * 2);
  gaugeCtx.fillStyle = "#4A90E2";
  gaugeCtx.fill();
  gaugeCtx.strokeStyle = "#fff";
  gaugeCtx.lineWidth = 2;
  gaugeCtx.stroke();
}

// ==================== UI 绑定与状态同步 ====================
const nSlider = document.getElementById("n-slider");
const tSlider = document.getElementById("t-slider");
const vSlider = document.getElementById("v-slider"); // 新增：容器体积滑块

const nValueSpan = document.getElementById("n-value");
const tValueSpan = document.getElementById("t-value");
const vValueSpan = document.getElementById("v-value"); // 新增：体积显示

const n0Display = document.getElementById("n0-display");
const pDisplay = document.getElementById("p-display");
const nAbsSpan = document.getElementById("n-abs");
const vAbsSpan = document.getElementById("v-abs"); // 新增：统计框体积显示（可选）
const gaugeValueDisplay = document.getElementById("gauge-value");

function updateUI() {
  const n = parseInt(nSlider.value, 10);
  const t = parseFloat(tSlider.value);
  const volume = vSlider ? parseFloat(vSlider.value) : currentVolume;

  const density = n / volume;
  const rawPressure = density * t * PRESSURE_SCALE;
  const pressure = THREE.MathUtils.clamp(rawPressure, 0, CONFIG.pressureMax);

  nValueSpan.textContent = n;
  tValueSpan.textContent = t.toFixed(2);
  if (vValueSpan) vValueSpan.textContent = Math.round(volume);

  n0Display.textContent = density.toFixed(3);
  pDisplay.textContent = pressure.toFixed(3);
  nAbsSpan.textContent = n;
  if (vAbsSpan) vAbsSpan.textContent = `${Math.round(volume)} `;
  gaugeValueDisplay.textContent = pressure.toFixed(3);

  drawGauge(pressure);
}

nSlider.addEventListener("input", (e) => {
  currentN = parseInt(e.target.value, 10);
  generateParticles(currentN, currentT);
  updateUI();
});

tSlider.addEventListener("input", (e) => {
  const nextT = parseFloat(e.target.value);
  adjustSpeedByTemperature(nextT);
  updateUI();
});

if (vSlider) {
  vSlider.addEventListener("input", (e) => {
    const nextVolume = parseFloat(e.target.value);
    setContainerVolume(nextVolume);
    updateUI();
  });
}

// ==================== 动画循环与自适应 ====================
const dummyMatrix = new THREE.Matrix4();

function bounceAxis(pos, vel, axis, limit) {
  const margin = CONFIG.wallBounceMargin;
  if (pos[axis] > limit) {
    pos[axis] = limit - (pos[axis] - limit) - margin;
    vel[axis] = -vel[axis];
  } else if (pos[axis] < -limit) {
    pos[axis] = -limit + (-limit - pos[axis]) + margin;
    vel[axis] = -vel[axis];
  }
}

function animate() {
  requestAnimationFrame(animate);

  if (spheresMesh && positions.length > 0) {
    const limit = Math.max(0.5, halfSize - CONFIG.moleculeRadius);

    for (let i = 0; i < positions.length; i++) {
      const pos = positions[i];
      const vel = velocities[i];

      pos.add(vel);
      bounceAxis(pos, vel, "x", limit);
      bounceAxis(pos, vel, "y", limit);
      bounceAxis(pos, vel, "z", limit);

      dummyMatrix.makeTranslation(pos.x, pos.y, pos.z);
      spheresMesh.setMatrixAt(i, dummyMatrix);
    }

    spheresMesh.instanceMatrix.needsUpdate = true;
  }

  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 初始化
generateParticles(currentN, currentT);
updateUI();
animate();
