const THREE = window.THREE;
const OrbitControls = THREE.OrbitControls;
const CSS2DRenderer = THREE.CSS2DRenderer;
const CSS2DObject = THREE.CSS2DObject;

// 物理常量（地球半径 m，引力常数 * 地球质量 m^3/s^2）
const R_EARTH = 6.371e6;
const GM = 3.986004418e14;

const SATELLITE_PRESETS = {
  geo: { inclination: 0, defaultRadius: 6.6 },
  inclined: { inclination: 45, defaultRadius: 6.6 },
  leo: { inclination: 0, defaultRadius: 1.05 },
  polar: { inclination: 90, defaultRadius: 1.2 },
  equatorial: { inclination: 0, defaultRadius: 1.5 },
};

function getSatelliteTypeName(radiusRe, inclinationDeg) {
  const isGeoRadius = Math.abs(radiusRe - 6.6) < 0.05;
  const isEquatorial = inclinationDeg === 0;
  const isPolar = inclinationDeg === 90;

  if (isGeoRadius && isEquatorial)
    return { name: "地球静止卫星", color: "#ff8844" };
  if (isGeoRadius && isPolar) return { name: "同步极地卫星", color: "#ff6688" };
  if (isGeoRadius) return { name: "同步卫星", color: "#88aaff" };
  if (isEquatorial) return { name: "赤道卫星", color: "#44aaff" };
  if (isPolar) return { name: "极地卫星", color: "#ffaa99" };
  return { name: "普通卫星", color: "#66cc99" };
}

// 场景、相机与渲染器
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050814);
scene.fog = new THREE.FogExp2(0x050814, 0.0008);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.1,
  1000,
);
camera.position.set(12, 8, 16);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(window.devicePixelRatio || 1);
document.getElementById("canvas-container").appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = "absolute";
labelRenderer.domElement.style.top = "0px";
labelRenderer.domElement.style.left = "0px";
labelRenderer.domElement.style.pointerEvents = "none";
document.body.appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = false;
controls.enableZoom = true;
controls.zoomSpeed = 1.2;
controls.rotateSpeed = 0.8;
controls.target.set(0, 0, 0);

// 光照
scene.add(new THREE.AmbientLight(0x334466, 1.2));

const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
dirLight.position.set(15, 12, 10);
dirLight.castShadow = true;
scene.add(dirLight);

const backLight = new THREE.DirectionalLight(0x6688cc, 0.5);
backLight.position.set(-12, -8, -10);
scene.add(backLight);

const fillLight = new THREE.PointLight(0x4488ff, 0.3);
fillLight.position.set(-8, 5, 8);
scene.add(fillLight);

// 星空背景
const starCount = 1500;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = (Math.random() - 0.5) * 180;
  starPositions[i * 3 + 1] = (Math.random() - 0.5) * 180;
  starPositions[i * 3 + 2] = (Math.random() - 0.5) * 180 - 20;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(starPositions, 3),
);
const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 0.2,
  transparent: true,
  opacity: 0.6,
});
const stars = new THREE.Points(starGeometry, starMaterial);
scene.add(stars);

// 太空微粒
const particleCount = 600;
const particlePositions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  particlePositions[i * 3] = (Math.random() - 0.5) * 30;
  particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 30;
  particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 30;
}
const particleGeo = new THREE.BufferGeometry();
particleGeo.setAttribute(
  "position",
  new THREE.BufferAttribute(particlePositions, 3),
);
const particleMat = new THREE.PointsMaterial({
  color: 0x88aaff,
  size: 0.04,
  transparent: true,
  opacity: 0.4,
});
const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// 地球与云层
const textureLoader = new THREE.TextureLoader();
const planetTextures = window.planetTextures || {};

const earthGeometry = new THREE.SphereGeometry(1, 64, 64);
const earthMaterial = new THREE.MeshPhongMaterial({
  map: planetTextures["earth_atmos_2048.jpg"]
    ? textureLoader.load(planetTextures["earth_atmos_2048.jpg"])
    : null,
  specularMap: planetTextures["earth_specular_2048.jpg"]
    ? textureLoader.load(planetTextures["earth_specular_2048.jpg"])
    : null,
  specular: new THREE.Color("grey"),
  shininess: 5,
  normalMap: planetTextures["earth_normal_2048.jpg"]
    ? textureLoader.load(planetTextures["earth_normal_2048.jpg"])
    : null,
  color: planetTextures["earth_atmos_2048.jpg"] ? 0xffffff : 0x2563eb,
});
const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
earthMesh.castShadow = true;
scene.add(earthMesh);

const cloudMesh = new THREE.Mesh(
  new THREE.SphereGeometry(1.012, 48, 48),
  new THREE.MeshPhongMaterial({
    map: planetTextures["earth_clouds_1024.png"]
      ? textureLoader.load(planetTextures["earth_clouds_1024.png"])
      : null,
    transparent: true,
    opacity: 0.15,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }),
);
scene.add(cloudMesh);

// 赤道环与地轴
const equatorRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.02, 0.02, 16, 128),
  new THREE.MeshStandardMaterial({ color: 0xff5555, emissive: 0x441111 }),
);
equatorRing.rotation.x = Math.PI / 2;
scene.add(equatorRing);

const yAxisPoints = [
  new THREE.Vector3(0, -1.6, 0),
  new THREE.Vector3(0, 1.6, 0),
];
const yAxisLine = new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(yAxisPoints),
  new THREE.LineBasicMaterial({ color: 0x88aaff }),
);
scene.add(yAxisLine);

// 赤道参考点
const groundMarker = new THREE.Mesh(
  new THREE.SphereGeometry(0.08, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xffaa44, emissive: 0x442200 }),
);
scene.add(groundMarker);

const markerGlow = new THREE.PointLight(0xffaa44, 0.5, 4);
groundMarker.add(markerGlow);

// 卫星本体与发光
const satellite = new THREE.Mesh(
  new THREE.SphereGeometry(0.18, 24, 24),
  new THREE.MeshStandardMaterial({
    color: 0xff8844,
    metalness: 0.7,
    roughness: 0.3,
    emissive: 0x442200,
  }),
);
satellite.castShadow = true;
scene.add(satellite);

const satGlow = new THREE.PointLight(0xff8844, 0.8, 6);
satellite.add(satGlow);

// 2D 标签
const satLabelDiv = document.createElement("div");
satLabelDiv.textContent = "🛰️ 地球静止卫星";
satLabelDiv.style.backgroundColor = "rgba(0,0,0,0.7)";
satLabelDiv.style.color = "#ffaa66";
satLabelDiv.style.fontSize = "14px";
satLabelDiv.style.padding = "2px 8px";
satLabelDiv.style.borderRadius = "20px";
satLabelDiv.style.border = "1px solid #ffaa66";
const satLabel = new CSS2DObject(satLabelDiv);
scene.add(satLabel);

const markerDiv = document.createElement("div");
markerDiv.textContent = "📍 赤道参考点";
markerDiv.style.backgroundColor = "rgba(0,0,0,0.6)";
markerDiv.style.color = "#ffcc88";
markerDiv.style.fontSize = "10px";
markerDiv.style.padding = "2px 6px";
markerDiv.style.borderRadius = "12px";
const markerLabel = new CSS2DObject(markerDiv);
scene.add(markerLabel);

// 轨道与辅助线
let equatorialOrbit = null;
let inclinedOrbit = null;
let ghostOrbit = null;
let dashLine = null;
let ghostVisible = true;

function createEquatorialOrbit(radius) {
  const points = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    points.push(
      new THREE.Vector3(radius * Math.cos(theta), 0, radius * Math.sin(theta)),
    );
  }
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0x44aaff }),
  );
}

function createInclinedOrbit(radius, inclinationRad) {
  const points = [];
  const segments = 128;
  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    const x = radius * Math.cos(theta);
    const zBase = radius * Math.sin(theta);
    const y = -zBase * Math.sin(inclinationRad);
    const z = zBase * Math.cos(inclinationRad);
    points.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0xffaa88 }),
  );
}

function createGhostOrbit(radius) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 36, 24),
    new THREE.MeshBasicMaterial({
      color: 0x2277aa,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    }),
  );
}

function createDashLine() {
  const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 0)];
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: 0x66ccff }),
  );
}

const arrowHelper = new THREE.ArrowHelper(
  new THREE.Vector3(1, 0, 0),
  new THREE.Vector3(0, 0, 0),
  1,
  0x66ccff,
  0.6,
  0.4,
);
scene.add(arrowHelper);

// 仿真状态
let currentInclinationDeg = 0;
let satOrbitRadius = 6.6;
let angle = 0;
let earthAngle = 0;
const earthRotationSpeed = 0.006;

function getSatAngularSpeed() {
  return earthRotationSpeed * Math.pow(6.6 / satOrbitRadius, 1.5);
}

function updatePhysicsDisplay(radiusRe) {
  const r = radiusRe * R_EARTH;
  const v = Math.sqrt(GM / r);
  const omega = v / r;
  const periodSec = (2 * Math.PI) / omega;
  const acc = GM / (r * r);

  document.getElementById("speedValue").innerHTML =
    `${(v / 1000).toFixed(2)} km/s`;
  document.getElementById("omegaValue").innerHTML =
    `${omega.toExponential(2)} rad/s`;
  document.getElementById("periodValue").innerHTML =
    `${(periodSec / 3600).toFixed(2)} h`;
  document.getElementById("accValue").innerHTML = `${acc.toFixed(2)} m/s²`;
}

function updateSatelliteLabel() {
  const info = getSatelliteTypeName(satOrbitRadius, currentInclinationDeg);
  const hexColor = parseInt(info.color.slice(1), 16);

  satLabelDiv.textContent = `🛰️ ${info.name}`;
  satLabelDiv.style.color = info.color;
  satLabelDiv.style.borderColor = info.color;
  satellite.material.color.setHex(hexColor);

  const badge = document.getElementById("satTypeBadge");
  badge.textContent = `🛰️ ${info.name}`;
  badge.style.color = info.color;
  badge.style.borderColor = info.color;
  badge.style.background = `${info.color}18`;
}

function rebuildOrbits() {
  if (equatorialOrbit) scene.remove(equatorialOrbit);
  if (inclinedOrbit) scene.remove(inclinedOrbit);
  if (ghostOrbit) scene.remove(ghostOrbit);

  equatorialOrbit = createEquatorialOrbit(satOrbitRadius);
  const incRad = (currentInclinationDeg * Math.PI) / 180;
  inclinedOrbit = createInclinedOrbit(satOrbitRadius, incRad);
  ghostOrbit = createGhostOrbit(satOrbitRadius);

  scene.add(equatorialOrbit);
  scene.add(inclinedOrbit);
  scene.add(ghostOrbit);

  const isEquatorial = currentInclinationDeg === 0;
  equatorialOrbit.visible = isEquatorial;
  inclinedOrbit.visible = !isEquatorial;
  ghostOrbit.visible = ghostVisible;
}

function getSatellitePosition(theta) {
  const x = satOrbitRadius * Math.cos(theta);
  const zBase = satOrbitRadius * Math.sin(theta);
  const incRad = (currentInclinationDeg * Math.PI) / 180;

  if (incRad === 0) return new THREE.Vector3(x, 0, zBase);
  const y = -zBase * Math.sin(incRad);
  const z = zBase * Math.cos(incRad);
  return new THREE.Vector3(x, y, z);
}

function updateGroundMarker(theta) {
  const r = 1.02;
  const x = r * Math.cos(theta);
  const z = r * Math.sin(theta);
  groundMarker.position.set(x, 0, z);
  markerLabel.position.set(x, 0.2, z);
}

function updateDashLine(satPos) {
  const projPos = new THREE.Vector3(satPos.x, 0, satPos.z);
  if (dashLine) scene.remove(dashLine);

  const color = currentInclinationDeg > 0 ? 0xffaa88 : 0x66ccff;
  dashLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([satPos, projPos]),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 }),
  );
  scene.add(dashLine);
}

function updateArrow(satPos) {
  const dir = new THREE.Vector3()
    .subVectors(new THREE.Vector3(0, 0, 0), satPos)
    .normalize();
  const len = Math.max(0.5, satPos.length() - 1.25);
  arrowHelper.setDirection(dir);
  arrowHelper.setLength(len, 0.6, 0.4);
  arrowHelper.position.copy(satPos);
}

// 控件绑定
const inclinationSlider = document.getElementById("inclinationSlider");
const inclinationVal = document.getElementById("inclinationVal");
const orbitSlider = document.getElementById("orbitSlider");
const orbitVal = document.getElementById("orbitVal");
const resetViewBtn = document.getElementById("resetViewBtn");
const toggleOrbitBtn = document.getElementById("toggleOrbitBtn");

function clearPresetHighlight() {
  document.querySelectorAll("#satTypeGroup .mode-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
}

function applyPreset(type) {
  const preset = SATELLITE_PRESETS[type];
  if (!preset) return;

  satOrbitRadius = preset.defaultRadius;
  orbitSlider.value = String(preset.defaultRadius);
  orbitVal.innerText = preset.defaultRadius.toFixed(2);

  currentInclinationDeg = preset.inclination;
  inclinationSlider.value = String(preset.inclination);
  inclinationVal.innerText = `${preset.inclination}°`;

  document.querySelectorAll("#satTypeGroup .mode-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === type);
  });

  rebuildOrbits();
  updatePhysicsDisplay(satOrbitRadius);
  updateSatelliteLabel();
}

function updateOrbitRadius(radiusRe) {
  satOrbitRadius = radiusRe;
  orbitVal.innerText = radiusRe.toFixed(2);
  rebuildOrbits();
  updatePhysicsDisplay(satOrbitRadius);
  updateSatelliteLabel();
  clearPresetHighlight();
}

function updateInclination(deg) {
  currentInclinationDeg = deg;
  inclinationVal.innerText = `${deg}°`;
  rebuildOrbits();
  updateSatelliteLabel();
  clearPresetHighlight();
}

document.querySelectorAll("#satTypeGroup .mode-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    applyPreset(e.currentTarget.dataset.type);
  });
});

inclinationSlider.addEventListener("input", (e) => {
  updateInclination(parseFloat(e.target.value));
});

orbitSlider.addEventListener("input", (e) => {
  updateOrbitRadius(parseFloat(e.target.value));
});

resetViewBtn.addEventListener("click", () => {
  camera.position.set(12, 8, 16);
  controls.target.set(0, 0, 0);
  controls.update();
});

toggleOrbitBtn.addEventListener("click", () => {
  ghostVisible = !ghostVisible;
  if (ghostOrbit) ghostOrbit.visible = ghostVisible;
  toggleOrbitBtn.textContent = ghostVisible ? "🔘 隐藏辅助球" : "🔘 显示辅助球";
});

dashLine = createDashLine();
scene.add(dashLine);
applyPreset("geo");

function animate() {
  earthAngle -= earthRotationSpeed;
  if (earthAngle < -Math.PI * 2) earthAngle += Math.PI * 2;
  earthMesh.rotation.y += earthRotationSpeed;

  const satOmega = getSatAngularSpeed();
  angle -= satOmega;
  if (angle < -Math.PI * 2) angle += Math.PI * 2;

  const satPos = getSatellitePosition(angle);
  satellite.position.copy(satPos);
  satLabel.position.copy(satPos);
  satLabel.position.y += 0.35;

  updateGroundMarker(earthAngle);
  updateDashLine(satPos);
  updateArrow(satPos);

  if (currentInclinationDeg > 0) {
    const heightAbs = Math.abs(satPos.y);
    satGlow.intensity = 0.6 + heightAbs * 0.8;
    markerGlow.intensity = 0.4;
  } else {
    satGlow.intensity = 0.7;
    markerGlow.intensity = 0.6;
  }

  cloudMesh.rotation.y += earthRotationSpeed * 0.85;
  stars.rotation.y += 0.0003;
  stars.rotation.x += 0.0002;
  particles.rotation.y += 0.0002;

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});
