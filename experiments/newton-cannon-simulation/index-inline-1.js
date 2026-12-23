const canvas = document.getElementById("simulationCanvas");
const ctx = canvas.getContext("2d");

const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
const launchBtn = document.getElementById("launchBtn");
const resetBtn = document.getElementById("resetBtn");
const perfectBtn = document.getElementById("perfectBtn");
const trajectoryStatus = document.getElementById("trajectoryStatus");
const tabs = document.querySelectorAll(".tab");
const tabContents = document.querySelectorAll(".tab-content");

const earthRadius = 110;
const mountainHeight = 14;
const earthX = canvas.width / 2;
const earthY = canvas.height * 0.62;
const cannonX = earthX;
const cannonY = earthY - earthRadius - mountainHeight;
const orbitRadius = earthRadius + mountainHeight;

const gravitationalParameter = 80000;
const firstCosmicVelocity = Math.sqrt(gravitationalParameter / orbitRadius);
const secondCosmicVelocity = firstCosmicVelocity * Math.sqrt(2);

let launchVelocity = 3.0;
let projectiles = [];
let animationId = null;
let isSimulating = false;
let currentTrajectoryType = "earth";

function init() {
  drawStaticElements();
  updateSpeedDisplay();
  updateTrajectoryStatus();
}

function updateTrajectoryStatus() {
  if (launchVelocity < 7.9) {
    trajectoryStatus.textContent = "当前轨迹：落回地球";
    trajectoryStatus.className = "trajectory-status status-earth";
    currentTrajectoryType = "earth";
  } else if (Math.abs(launchVelocity - 7.9) < 0.1) {
    trajectoryStatus.textContent = "当前轨迹：圆周轨道";
    trajectoryStatus.className = "trajectory-status status-circular";
    currentTrajectoryType = "circular";
  } else if (launchVelocity < 11.2) {
    trajectoryStatus.textContent = "当前轨迹：椭圆轨道";
    trajectoryStatus.className = "trajectory-status status-elliptical";
    currentTrajectoryType = "elliptical";
  } else {
    trajectoryStatus.textContent = "当前轨迹：脱离轨道";
    trajectoryStatus.className = "trajectory-status status-escape";
    currentTrajectoryType = "escape";
  }
}

function drawStaticElements() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawStars();

  // 地球主体
  ctx.beginPath();
  const earthGrad = ctx.createRadialGradient(
    earthX,
    earthY,
    0,
    earthX,
    earthY,
    earthRadius,
  );
  earthGrad.addColorStop(0, "#2a9d8f");
  earthGrad.addColorStop(0.5, "#1d6a5f");
  earthGrad.addColorStop(1, "#0c4a3e");
  ctx.fillStyle = earthGrad;
  ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // 地球轮廓
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 理想圆周轨道虚线
  ctx.beginPath();
  ctx.arc(earthX, earthY, orbitRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(46, 204, 113, 0.5)";
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // 山峰
  ctx.beginPath();
  ctx.moveTo(earthX - 18, earthY - earthRadius);
  ctx.lineTo(earthX, cannonY);
  ctx.lineTo(earthX + 18, earthY - earthRadius);
  ctx.fillStyle = "#6d4c41";
  ctx.fill();

  // 炮管
  ctx.beginPath();
  ctx.moveTo(cannonX, cannonY);
  ctx.lineTo(cannonX + 22, cannonY);
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#8d6e63";
  ctx.stroke();

  // 炮座
  ctx.beginPath();
  ctx.arc(cannonX, cannonY, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#5d4037";
  ctx.fill();

  // 炮口高光
  ctx.beginPath();
  ctx.arc(cannonX + 22, cannonY, 3, 0, Math.PI * 2);
  ctx.fillStyle = "#e0e0e0";
  ctx.fill();
}

function drawStars() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.8;
    const r = Math.random() * 1.2 + 0.3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 1)";
  for (let i = 0; i < 18; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.7;
    const r = Math.random() * 1.5 + 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const ang = (k * Math.PI) / 4;
      const len = r * 2.5;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }
}

function updateSpeedDisplay() {
  speedValue.textContent = `${launchVelocity.toFixed(1)} km/s`;

  if (launchVelocity < 7.9) {
    speedValue.style.background = "rgba(52, 152, 219, 0.35)";
  } else if (Math.abs(launchVelocity - 7.9) < 0.1) {
    speedValue.style.background = "rgba(46, 204, 113, 0.35)";
  } else if (launchVelocity < 11.2) {
    speedValue.style.background = "rgba(241, 196, 15, 0.35)";
  } else {
    speedValue.style.background = "rgba(231, 76, 60, 0.35)";
  }

  updateTrajectoryStatus();
}

function createProjectile() {
  const vx = launchVelocity * (firstCosmicVelocity / 7.9);
  let trailColor;

  if (vx < firstCosmicVelocity * 0.95) {
    trailColor = "#3498db";
  } else if (Math.abs(vx - firstCosmicVelocity) < firstCosmicVelocity * 0.05) {
    trailColor = "#2ecc71";
  } else if (vx < secondCosmicVelocity) {
    trailColor = "#f1c40f";
  } else {
    trailColor = "#e74c3c";
  }

  return {
    x: cannonX,
    y: cannonY,
    vx,
    vy: 0,
    trail: [],
    active: true,
    trailColor,
    startTime: Date.now(),
  };
}

function updateProjectile(proj) {
  if (!proj.active) return;

  const dx = proj.x - earthX;
  const dy = proj.y - earthY;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < earthRadius) {
    proj.active = false;
    return;
  }

  const accel = gravitationalParameter / (dist * dist);
  const ax = (-accel * dx) / dist;
  const ay = (-accel * dy) / dist;

  const dt = 0.05;
  proj.vx += ax * dt;
  proj.vy += ay * dt;
  proj.x += proj.vx * dt;
  proj.y += proj.vy * dt;

  const now = Date.now();
  const lastPoint = proj.trail[proj.trail.length - 1];
  if (proj.trail.length === 0 || now - lastPoint.time > 40) {
    proj.trail.push({ x: proj.x, y: proj.y, time: now });
  }
  if (proj.trail.length > 260) {
    proj.trail.shift();
  }

  const margin = 120;
  if (
    proj.x < -margin ||
    proj.x > canvas.width + margin ||
    proj.y < -margin ||
    proj.y > canvas.height + margin
  ) {
    proj.active = false;
  }

  if (now - proj.startTime > 45000) {
    proj.active = false;
  }
}

function drawProjectile(proj) {
  if (!proj.active) return;

  if (proj.trail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(proj.trail[0].x, proj.trail[0].y);
    for (let i = 1; i < proj.trail.length; i++) {
      ctx.lineTo(proj.trail[i].x, proj.trail[i].y);
    }
    ctx.strokeStyle = `${proj.trailColor}CC`;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  // 炮弹本体
  ctx.beginPath();
  ctx.arc(proj.x, proj.y, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = "#FFD700";
  ctx.fill();

  // 外光晕
  ctx.beginPath();
  ctx.arc(proj.x, proj.y, 8, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 215, 0, 0.7)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 尾部短渐变拖尾
  if (proj.trail.length > 2) {
    const tailLen = 12;
    const startIdx = Math.max(proj.trail.length - tailLen, 0);
    const tx = proj.trail[startIdx].x;
    const ty = proj.trail[startIdx].y;
    const grad = ctx.createLinearGradient(proj.x, proj.y, tx, ty);
    grad.addColorStop(0, "rgba(255, 200, 0, 0.8)");
    grad.addColorStop(1, "rgba(255, 100, 0, 0)");

    ctx.beginPath();
    ctx.moveTo(proj.x, proj.y);
    ctx.lineTo(tx, ty);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function animate() {
  drawStaticElements();

  for (let i = 0; i < projectiles.length; i++) {
    const proj = projectiles[i];
    updateProjectile(proj);
    drawProjectile(proj);
  }

  projectiles = projectiles.filter((p) => p.active);
  if (projectiles.length > 0) {
    animationId = requestAnimationFrame(animate);
  } else {
    isSimulating = false;
  }
}

function launchProjectile() {
  if (isSimulating) return;
  projectiles = [];
  projectiles.push(createProjectile());
  isSimulating = true;
  if (animationId) cancelAnimationFrame(animationId);
  animate();
}

function setPerfectOrbit() {
  speedSlider.value = 7.9;
  launchVelocity = 7.9;
  updateSpeedDisplay();
  launchProjectile();
}

function resetSimulation() {
  if (animationId) cancelAnimationFrame(animationId);
  projectiles = [];
  isSimulating = false;
  drawStaticElements();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.remove("active"));
    tabContents.forEach((c) => c.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(`${tab.dataset.tab}-tab`).classList.add("active");
  });
});

speedSlider.addEventListener("input", () => {
  launchVelocity = parseFloat(speedSlider.value);
  updateSpeedDisplay();
});

launchBtn.addEventListener("click", launchProjectile);
resetBtn.addEventListener("click", resetSimulation);
perfectBtn.addEventListener("click", setPerfectOrbit);
window.addEventListener("load", init);
