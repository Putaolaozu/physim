const canvas = document.getElementById("canvas");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a1a2e);

// ===== 相机与渲染器 =====
const camera = new THREE.PerspectiveCamera(
  45,
  canvas.clientWidth / canvas.clientHeight,
  0.1,
  1000,
);
camera.position.set(0, 3, 15);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
});
renderer.setSize(canvas.clientWidth, canvas.clientHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;

// ===== 灯光 =====
const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(10, 15, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);

const pointLight = new THREE.PointLight(0xffffff, 0.5);
pointLight.position.set(-5, 5, 5);
scene.add(pointLight);

// ===== 物理参数与状态 =====
const physics = {
  g: 10,
  k: 100000,
  trackRadius: 2,
  ballRadius: 0.2,
  ballMass: 1,
  trackMass: 3,
  initialHeight: 2,
  dt: 0.0001,
  speedMultiplier: 0.2,
  running: false,
  time: 0,
};

const state = {
  ballPos: new THREE.Vector3(-physics.trackRadius, physics.initialHeight, 0),
  trackPos: new THREE.Vector3(0, 0, 0),
  ballVel: new THREE.Vector3(0, 0, 0),
  trackVel: new THREE.Vector3(0, 0, 0),
  initialBallX: 0,
};

// ===== 地面与弧形轨道 =====
const groundGeometry = new THREE.BoxGeometry(20, 0.2, 10);
const groundMaterial = new THREE.MeshPhongMaterial({ color: 0x4ecca3 });
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.position.y = -physics.trackRadius - 0.3;
ground.receiveShadow = true;
scene.add(ground);

function createTrackShape() {
  const shape = new THREE.Shape();
  const R = physics.trackRadius;
  const r = physics.ballRadius;
  const thickness = 0.1;

  shape.moveTo(-R - r, 0);
  const segments = 64;
  const step = Math.PI / segments;
  for (let i = 0; i <= segments; i++) {
    const angle = Math.PI + i * step;
    shape.lineTo((R + r) * Math.cos(angle), (R + r) * Math.sin(angle));
  }

  shape.lineTo(R + r, 0);
  shape.lineTo(R + r + thickness, 0);
  shape.lineTo(R + r + thickness, -R - r - thickness);
  shape.lineTo(-R - r - thickness, -R - r - thickness);
  shape.lineTo(-R - r - thickness, 0);
  shape.lineTo(-R - r, 0);
  return shape;
}

const trackExtrudeSettings = { depth: 0.4, bevelEnabled: false };
const trackGeometry = new THREE.ExtrudeGeometry(
  createTrackShape(),
  trackExtrudeSettings,
);
const trackMaterial = new THREE.MeshPhongMaterial({ color: 0xffd700 });
const track = new THREE.Mesh(trackGeometry, trackMaterial);
track.position.set(0, 0, -0.2);
track.castShadow = true;
track.receiveShadow = true;
scene.add(track);

// ===== 小球与轨迹 =====
const ballGeometry = new THREE.SphereGeometry(physics.ballRadius, 32, 32);
const ballMaterial = new THREE.MeshPhongMaterial({
  color: 0x00d4ff,
  emissive: 0x00d4ff,
  emissiveIntensity: 0.2,
});
const ball = new THREE.Mesh(ballGeometry, ballMaterial);
ball.castShadow = true;
scene.add(ball);

const trailPoints = [];
const trailGeometry = new THREE.BufferGeometry();
const trailMaterial = new THREE.LineBasicMaterial({
  color: 0x00d4ff,
  linewidth: 2,
});
const trail = new THREE.Line(trailGeometry, trailMaterial);
scene.add(trail);

// ===== 受力计算与物理步进 =====
function calcBallForce(ballPos, trackPos) {
  const dist = ballPos.distanceTo(trackPos);
  const radial = new THREE.Vector3().subVectors(trackPos, ballPos);

  if (ballPos.y <= 0) {
    const dir = radial.normalize();
    const forceMag = physics.k * (dist - physics.trackRadius);
    const force = dir.multiplyScalar(forceMag);
    force.y -= physics.ballMass * physics.g;
    return force;
  }

  return ballPos.x < trackPos.x
    ? new THREE.Vector3(
        physics.k * (trackPos.x - physics.trackRadius - ballPos.x),
        -physics.ballMass * physics.g,
        0,
      )
    : new THREE.Vector3(
        physics.k * (trackPos.x + physics.trackRadius - ballPos.x),
        -physics.ballMass * physics.g,
        0,
      );
}

function calcTrackForce(ballPos, trackPos) {
  const dist = ballPos.distanceTo(trackPos);
  const radial = new THREE.Vector3().subVectors(trackPos, ballPos);

  if (ballPos.y <= 0) {
    const dir = radial.normalize();
    const forceMag = physics.k * (dist - physics.trackRadius);
    return dir.multiplyScalar(-forceMag);
  }

  return ballPos.x < trackPos.x
    ? new THREE.Vector3(
        -physics.k * (trackPos.x - physics.trackRadius - ballPos.x),
        0,
        0,
      )
    : new THREE.Vector3(
        -physics.k * (trackPos.x + physics.trackRadius - ballPos.x),
        0,
        0,
      );
}

function physicsStep() {
  const subSteps = 10;
  for (let i = 0; i < subSteps; i++) {
    const fBall = calcBallForce(state.ballPos, state.trackPos);
    const fTrack = calcTrackForce(state.ballPos, state.trackPos);

    state.ballVel.x += (fBall.x / physics.ballMass) * physics.dt;
    state.ballVel.y += (fBall.y / physics.ballMass) * physics.dt;
    state.trackVel.x += (fTrack.x / physics.trackMass) * physics.dt;
    state.trackVel.z = 0;

    state.ballPos.x += state.ballVel.x * physics.dt;
    state.ballPos.y += state.ballVel.y * physics.dt;
    state.trackPos.x += state.trackVel.x * physics.dt;

    physics.time += physics.dt;
  }
}

// ===== UI 与场景更新 =====
function updateUI() {
  const ekBall =
    0.5 * physics.ballMass * (state.ballVel.x ** 2 + state.ballVel.y ** 2);
  const ekTrack = 0.5 * physics.trackMass * state.trackVel.x ** 2;
  const epBall =
    physics.ballMass * physics.g * (state.ballPos.y + physics.trackRadius);
  const totalEnergy = ekBall + ekTrack + epBall;

  const pBall = physics.ballMass * state.ballVel.x;
  const pTrack = physics.trackMass * state.trackVel.x;
  const totalP = pBall + pTrack;

  document.getElementById("ballMomentumValue").textContent = pBall.toFixed(2);
  document.getElementById("trackMomentumValue").textContent = pTrack.toFixed(2);
  document.getElementById("momentumValue").textContent = totalP.toFixed(2);
  document.getElementById("totalEnergyValue").textContent =
    totalEnergy.toFixed(2);

  const mx = physics.ballMass * Math.abs(state.ballPos.x - state.initialBallX);
  const Mx = physics.trackMass * Math.abs(state.trackPos.x);
  document.getElementById("mxValue").textContent = mx.toFixed(2);
  document.getElementById("MxValue").textContent = Mx.toFixed(2);
}

function updateScene() {
  ball.position.copy(state.ballPos);
  track.position.copy(state.trackPos);

  trailPoints.push(ball.position.clone());
  if (trailPoints.length > 500) {
    trailPoints.shift();
  }
  trailGeometry.setFromPoints(trailPoints);
}

function animate() {
  requestAnimationFrame(animate);
  if (physics.running) {
    const steps = Math.ceil(physics.speedMultiplier * 50);
    for (let i = 0; i < steps; i++) {
      physicsStep();
    }
    updateUI();
    updateScene();
  }
  controls.update();
  renderer.render(scene, camera);
}

function resetSimulation() {
  physics.running = false;
  physics.time = 0;
  state.ballPos.set(-physics.trackRadius, physics.initialHeight, 0);
  state.trackPos.set(0, 0, 0);
  state.ballVel.set(0, 0, 0);
  state.trackVel.set(0, 0, 0);
  state.initialBallX = -physics.trackRadius;
  trailPoints.length = 0;
  document.getElementById("startBtn").textContent = "开始";
  updateUI();
  updateScene();
}

// ===== 控件事件绑定 =====
document.getElementById("startBtn").addEventListener("click", function () {
  physics.running = !physics.running;
  this.textContent = physics.running ? "暂停" : "开始";
});

document.getElementById("resetBtn").addEventListener("click", resetSimulation);

document.getElementById("speedSlider").addEventListener("input", function () {
  physics.speedMultiplier = parseFloat(this.value);
  document.getElementById("speedValue").textContent = this.value + "x";
});

document.getElementById("heightSlider").addEventListener("input", function () {
  physics.initialHeight = parseFloat(this.value);
  document.getElementById("heightValue").textContent = this.value + "m";
  resetSimulation();
});

document
  .getElementById("ballMassSlider")
  .addEventListener("input", function () {
    physics.ballMass = parseFloat(this.value);
    document.getElementById("ballMassValue").textContent = this.value + "kg";
    resetSimulation();
  });

document
  .getElementById("trackMassSlider")
  .addEventListener("input", function () {
    physics.trackMass = parseFloat(this.value);
    document.getElementById("trackMassValue").textContent = this.value + "kg";
    resetSimulation();
  });

window.addEventListener("resize", function () {
  camera.aspect = canvas.clientWidth / canvas.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
});

// ===== 初始化 =====
state.initialBallX = -physics.trackRadius;
updateUI();
updateScene();
animate();
