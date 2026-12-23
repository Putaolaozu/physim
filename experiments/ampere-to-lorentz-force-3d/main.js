// domain check removed for authorized deployment

let params = {
  B: 1.0,
  v: 1.5,
  n: 20,
  S: 1.0,
  q: 0.1,
  chargeType: 1,
  L: 5.0,
  bAlpha: 0.4,
  wAlpha: 0.2,
  showI: true,
};

let scene, camera, renderer, controls;
let particles = [],
  bArrowsGroup,
  wire,
  faArrow,
  iArrow;
let particleContainer = new THREE.Group();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);
  camera = new THREE.PerspectiveCamera(
    40,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(6, 4, 10);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.getElementById("container").appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  scene.add(new THREE.AmbientLight(0xffffff, 0.8));

  bArrowsGroup = new THREE.Group();
  scene.add(bArrowsGroup);
  scene.add(particleContainer);

  iArrow = new THREE.ArrowHelper(
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, 0, 0),
    1,
    0x2e7d32,
    0.4,
    0.2,
  );
  scene.add(iArrow);

  createWire();
  updateBField();
  updateParticles();
  createFaArrow();

  window.addEventListener("resize", onWindowResize);
  animate();
}

function createWire() {
  if (wire) scene.remove(wire);
  const radius = Math.sqrt(params.S / Math.PI);
  const geometry = new THREE.CylinderGeometry(radius, radius, params.L, 32);
  const material = new THREE.MeshPhongMaterial({
    color: 0x999999,
    transparent: true,
    opacity: params.wAlpha,
  });
  wire = new THREE.Mesh(geometry, material);
  wire.rotation.z = Math.PI / 2;
  scene.add(wire);
}

function updateBField() {
  while (bArrowsGroup.children.length > 0)
    bArrowsGroup.remove(bArrowsGroup.children[0]);
  if (Math.abs(params.B) < 0.1) return;
  const bDir = new THREE.Vector3(0, 0, params.B > 0 ? 1 : -1);
  const density = Math.abs(params.B) * 3.5;
  const step = 2.0 / (density + 0.1);
  for (let x = -3; x <= 3; x += step) {
    for (let y = -2; y <= 2; y += step) {
      const arrow = new THREE.ArrowHelper(
        bDir,
        new THREE.Vector3(x, y, params.B > 0 ? -2 : 2),
        4,
        0x00ff7f,
        0.15,
        0.1,
      );
      arrow.line.material.transparent = true;
      arrow.line.material.opacity = params.bAlpha;
      arrow.cone.material.transparent = true;
      arrow.cone.material.opacity = params.bAlpha;
      bArrowsGroup.add(arrow);
    }
  }
}

function updateParticles() {
  while (particleContainer.children.length > 0)
    particleContainer.remove(particleContainer.children[0]);
  particles = [];
  const count = Math.floor(params.n * params.S * 2);
  const radius = Math.sqrt(params.S / Math.PI);
  const pGeo = new THREE.SphereGeometry(0.08, 12, 12);
  const pMat = new THREE.MeshPhongMaterial({
    color: params.chargeType === 1 ? 0xd32f2f : 0x222222,
  });

  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(pGeo, pMat);
    const r = Math.sqrt(Math.random()) * radius * 0.85;
    const theta = Math.random() * Math.PI * 2;
    p.position.set(
      (Math.random() - 0.5) * params.L,
      r * Math.sin(theta),
      r * Math.cos(theta),
    );
    const fArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      0.5,
      0x1976d2,
      0.1,
      0.05,
    );
    p.add(fArrow);
    p.userData.fArrow = fArrow;
    particles.push(p);
    particleContainer.add(p);
  }
}

function createFaArrow() {
  if (faArrow) scene.remove(faArrow);
  faArrow = new THREE.ArrowHelper(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(0, 0, 0),
    1,
    0xd32f2f,
    0.3,
    0.15,
  );
  scene.add(faArrow);
}

function animate() {
  requestAnimationFrame(animate);

  const vx = params.v;
  const Bz = params.B;
  const q = params.chargeType * params.q;

  const force_y = q * (-vx * Bz);

  const single_f_mag = Math.abs(q * vx * Bz);
  const total_F_mag = single_f_mag * (params.n * params.S * params.L);

  particles.forEach((p) => {
    p.position.x += params.v * 0.01;
    if (p.position.x > params.L / 2) p.position.x = -params.L / 2;
    if (p.position.x < -params.L / 2) p.position.x = params.L / 2;

    const fDir = force_y >= 0 ? 1 : -1;
    p.userData.fArrow.setDirection(new THREE.Vector3(0, fDir, 0));
    p.userData.fArrow.setLength(single_f_mag * 15 + 0.01, 0.1, 0.04);
    p.userData.fArrow.visible = single_f_mag > 0.001;
  });

  const wireR = Math.sqrt(params.S / Math.PI);
  const faSign = force_y >= 0 ? 1 : -1;
  faArrow.position.set(0, faSign * wireR, 0);
  faArrow.setDirection(new THREE.Vector3(0, faSign, 0));
  faArrow.setLength(total_F_mag * 0.4 + 0.1, 0.2, 0.1);
  faArrow.visible = total_F_mag > 0.01;

  const currentDir = params.chargeType * params.v >= 0 ? 1 : -1;
  iArrow.visible = params.showI && Math.abs(params.v) > 0.01;
  iArrow.setDirection(new THREE.Vector3(currentDir, 0, 0));
  iArrow.position.set(-currentDir * 1, -wireR - 0.5, 0);

  document.getElementById("fa-val").innerText = total_F_mag.toFixed(2);
  document.getElementById("fl-val").innerText = single_f_mag.toFixed(3);

  controls.update();
  renderer.render(scene, camera);
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

document.getElementById("b-slider").oninput = (e) => {
  params.B = parseFloat(e.target.value);
  document.getElementById("b-val").innerText = params.B;
  updateBField();
};
document.getElementById("v-slider").oninput = (e) => {
  params.v = parseFloat(e.target.value);
  document.getElementById("v-val").innerText = params.v;
};
document.getElementById("n-slider").oninput = (e) => {
  params.n = parseInt(e.target.value);
  document.getElementById("n-val").innerText = params.n;
  updateParticles();
};
document.getElementById("b-alpha").oninput = (e) => {
  params.bAlpha = parseFloat(e.target.value);
  document.getElementById("bt-val").innerText = params.bAlpha;
  updateBField();
};
document.getElementById("w-alpha").oninput = (e) => {
  params.wAlpha = parseFloat(e.target.value);
  document.getElementById("wt-val").innerText = params.wAlpha;
  if (wire) wire.material.opacity = params.wAlpha;
};
document.getElementById("check-i").onchange = (e) => {
  params.showI = e.target.checked;
};
document.getElementById("btn-pos").onclick = function () {
  params.chargeType = 1;
  this.classList.add("active");
  document.getElementById("btn-neg").classList.remove("active");
  updateParticles();
};
document.getElementById("btn-neg").onclick = function () {
  params.chargeType = -1;
  this.classList.add("active");
  document.getElementById("btn-pos").classList.remove("active");
  updateParticles();
};
document.getElementById("toggle-ui").onclick = () => {
  document.getElementById("ui-panel").classList.toggle("hidden");
};

init();
