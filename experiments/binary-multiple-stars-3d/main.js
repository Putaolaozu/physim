const G = 500;
let scene, camera, renderer, controls;
let stars = [];
let orbitLines = [];
let centerMesh;
let currentAngle = 0;

const config = {
  num: 2,
  L: 30,
  masses: [100, 100, 100, 100],
  showOrbit: true,
  showCenter: true,
};

init();
createSystem();
animate();

function init() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xffffff);

  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000,
  );
  camera.position.set(0, 50, 60);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  document.body.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.7));
  const sun = new THREE.PointLight(0xffffff, 0.8);
  sun.position.set(0, 50, 0);
  scene.add(sun);

  centerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff0000 }),
  );
  scene.add(centerMesh);

  document.getElementById("modelSelect").onchange = (e) => {
    config.num = parseInt(e.target.value);
    createSystem();
  };
  document.getElementById("input-L").oninput = (e) => {
    config.L = parseFloat(e.target.value);
    document.getElementById("val-L").innerText = config.L;
    updatePhysics();
  };
  document.getElementById("check-orbit").onchange = (e) =>
    (config.showOrbit = e.target.checked);
  document.getElementById("check-center").onchange = (e) =>
    (config.showCenter = e.target.checked);
  document.getElementById("toggle-btn").onclick = () =>
    document.getElementById("ui-panel").classList.toggle("hidden");

  window.addEventListener("resize", onWindowResize, false);
}

function createSystem() {
  stars.forEach((s) => scene.remove(s.mesh));
  orbitLines.forEach((l) => scene.remove(l));
  stars = [];
  orbitLines = [];

  const colors = [0x007bff, 0xff4400, 0x28a745, 0xffc107];
  const mContainer = document.getElementById("mass-inputs");
  mContainer.innerHTML = "";

  const loop = config.num;
  for (let i = 0; i < loop; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(1, 32, 32),
      new THREE.MeshPhongMaterial({ color: colors[i] }),
    );
    scene.add(mesh);

    const lineGeo = new THREE.BufferGeometry();
    const lineMat = new THREE.LineBasicMaterial({
      color: colors[i],
      transparent: true,
      opacity: 0.3,
    });
    const line = new THREE.Line(lineGeo, lineMat);
    scene.add(line);
    orbitLines.push(line);

    stars.push({
      mesh: mesh,
      mass: config.masses[i],
      r: 0,
      v: 0,
      omega: 0,
      force: 0,
      acc: 0,
      baseAngle: (i * Math.PI * 2) / loop,
    });

    const div = document.createElement("div");
    div.className = "group";

    const labelStr = config.num > 2 ? "所有星体质量" : `星体 ${i + 1} 质量`;
    if (config.num > 2 && i > 0) continue;

    div.innerHTML = `
                <label>${labelStr}: <span id="mv-${i}">${config.masses[i]}</span></label>
                <input type="range" id="mi-${i}" min="10" max="800" value="${config.masses[i]}">
            `;
    mContainer.appendChild(div);

    document.getElementById(`mi-${i}`).oninput = (e) => {
      const val = parseFloat(e.target.value);
      if (config.num > 2) {
        for (let k = 0; k < config.num; k++) {
          config.masses[k] = val;
          stars[k].mass = val;
        }
        document.getElementById(`mv-0`).innerText = val;
      } else {
        config.masses[i] = val;
        stars[i].mass = val;
        document.getElementById(`mv-${i}`).innerText = val;
      }
      updatePhysics();
    };
  }
  updatePhysics();
}

function updatePhysics() {
  const L = config.L;
  const n = config.num;

  if (n === 2) {
    const m1 = stars[0].mass;
    const m2 = stars[1].mass;

    const r1 = (m2 * L) / (m1 + m2);
    const r2 = (m1 * L) / (m1 + m2);

    const omega = Math.sqrt((G * (m1 + m2)) / Math.pow(L, 3));
    const force = (G * m1 * m2) / (L * L);

    applyState(0, r1, omega, force);
    applyState(1, r2, omega, force);

    stars[0].baseAngle = Math.PI;
    stars[1].baseAngle = 0;
  } else if (n === 3) {
    const m = stars[0].mass;
    const r = L / Math.sqrt(3);
    const force = (Math.sqrt(3) * G * m * m) / (L * L);

    const omega = Math.sqrt((3 * G * m) / Math.pow(L, 3));
    for (let i = 0; i < 3; i++) applyState(i, r, omega, force);
  } else if (n === 4) {
    const m = stars[0].mass;
    const r = L / Math.sqrt(2);

    const force = ((Math.sqrt(2) + 0.5) * G * m * m) / (L * L);

    const omega = Math.sqrt(force / (m * r));
    for (let i = 0; i < 4; i++) applyState(i, r, omega, force);
  }

  stars.forEach((s, i) => {
    const pts = [];
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(ang) * s.r, 0, Math.sin(ang) * s.r));
    }
    orbitLines[i].geometry.setFromPoints(pts);
  });
}

function applyState(idx, r, omega, force) {
  let s = stars[idx];
  s.r = r;
  s.omega = omega;
  s.force = force;
  s.v = omega * r;
  s.acc = omega * omega * r;

  const scale = Math.pow(s.mass / 100, 1 / 3);
  s.mesh.scale.set(scale, scale, scale);
}

function animate() {
  requestAnimationFrame(animate);

  currentAngle += 0.01;

  stars.forEach((s, i) => {
    const angle = currentAngle * s.omega + s.baseAngle;
    s.mesh.position.x = Math.cos(angle) * s.r;
    s.mesh.position.z = Math.sin(angle) * s.r;
    orbitLines[i].visible = config.showOrbit;
  });

  centerMesh.visible = config.showCenter;

  renderData();
  controls.update();
  renderer.render(scene, camera);
}

function renderData() {
  const container = document.getElementById("physics-content");
  let html = "";
  stars.forEach((s, i) => {
    html += `
            <div class="star-info">
                <strong>星体 ${i + 1}</strong> (M:${s.mass.toFixed(0)})<br>
                引力 F: ${s.force.toFixed(2)} N<br>
                半径 r: ${s.r.toFixed(2)} m<br>
                角速度 ω: ${s.omega.toFixed(3)} rad/s<br>
                线速度 v: ${s.v.toFixed(2)} m/s<br>
                向心加速度 a: ${s.acc.toFixed(2)} m/s²
            </div>`;
  });
  container.innerHTML = html;
}

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
