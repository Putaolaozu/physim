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

// 视觉与轨道参数（与 .earth-glow 的 340px 直径对齐）
const earthRadius = 170;
const mountainHeight = 28;
const earthX = canvas.width / 2;
const earthY = canvas.height * 0.62;
const cannonX = earthX;
const cannonY = earthY - earthRadius - mountainHeight;
const orbitRadius = earthRadius + mountainHeight;

// 仿真坐标系下的引力参数与特征速度
const gravitationalParameter = 140000;
const firstCosmicVelocity = Math.sqrt(gravitationalParameter / orbitRadius);
const secondCosmicVelocity = firstCosmicVelocity * Math.sqrt(2);

// 发射速度阈值（单位：km/s，与页面文案保持一致）
const V_CIRCULAR = 7.9;
const V_ESCAPE = 11.2;
const V_EPSILON = 0.05;

let launchVelocity = parseFloat(speedSlider?.value) || 3.0;
let projectiles = [];
let animationId = null;
let isSimulating = false;
let currentTrajectoryType = "earth";

function init() {
  drawStaticElements();
  updateSpeedDisplay();
  updateTrajectoryStatus();
}

function getTrajectoryCategory(speedKmS) {
  if (speedKmS < V_CIRCULAR - V_EPSILON) {
    return "earth";
  }
  if (Math.abs(speedKmS - V_CIRCULAR) <= V_EPSILON) {
    return "circular";
  }
  if (speedKmS < V_ESCAPE) {
    return "elliptical";
  }
  return "escape";
}

function updateTrajectoryStatus() {
  const category = getTrajectoryCategory(launchVelocity);
  currentTrajectoryType = category;

  if (category === "earth") {
    trajectoryStatus.textContent = "当前轨迹：落回地球";
    trajectoryStatus.className = "trajectory-status status-earth";
  } else if (category === "circular") {
    trajectoryStatus.textContent = "当前轨迹：圆周轨道";
    trajectoryStatus.className = "trajectory-status status-circular";
  } else if (category === "elliptical") {
    trajectoryStatus.textContent = "当前轨迹：椭圆轨道";
    trajectoryStatus.className = "trajectory-status status-elliptical";
  } else {
    trajectoryStatus.textContent = "当前轨迹：脱离轨道";
    trajectoryStatus.className = "trajectory-status status-escape";
  }
}

function drawStaticElements() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawStars();

  // 地球本体
  ctx.beginPath();
  const earthGradient = ctx.createRadialGradient(
    earthX,
    earthY,
    0,
    earthX,
    earthY,
    earthRadius,
  );
  earthGradient.addColorStop(0, "#2a9d8f");
  earthGradient.addColorStop(0.5, "#1d6a5f");
  earthGradient.addColorStop(1, "#0c4a3e");
  ctx.fillStyle = earthGradient;
  ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // 地球轮廓描边
  ctx.beginPath();
  ctx.arc(earthX, earthY, earthRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 参考圆轨道虚线
  ctx.beginPath();
  ctx.arc(earthX, earthY, orbitRadius, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(46, 204, 113, 0.5)";
  ctx.setLineDash([8, 6]);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // 山峰
  ctx.beginPath();
  ctx.moveTo(earthX - 34, earthY - earthRadius);
  ctx.lineTo(earthX, cannonY);
  ctx.lineTo(earthX + 34, earthY - earthRadius);
  ctx.fillStyle = "#6d4c41";
  ctx.fill();

  // 炮管（水平向右发射）
  ctx.beginPath();
  ctx.moveTo(cannonX, cannonY);
  ctx.lineTo(cannonX + 36, cannonY);
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#8d6e63";
  ctx.stroke();

  // 炮座与炮口
  ctx.beginPath();
  ctx.arc(cannonX, cannonY, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#5d4037";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cannonX + 36, cannonY, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#e0e0e0";
  ctx.fill();
}

function drawStars() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.8;
    const radius = Math.random() * 1.6 + 0.3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 1)";
  for (let i = 0; i < 12; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height * 0.7;
    const radius = Math.random() * 2 + 1.5;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    for (let j = 0; j < 4; j++) {
      const angle = (j * Math.PI) / 4;
      const len = radius * 3;
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    }
    ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

function updateSpeedDisplay() {
  speedValue.textContent = `${launchVelocity.toFixed(1)} km/s`;
  const category = getTrajectoryCategory(launchVelocity);

  if (category === "earth") {
    speedValue.style.background = "rgba(52, 152, 219, 0.35)";
  } else if (category === "circular") {
    speedValue.style.background = "rgba(46, 204, 113, 0.35)";
  } else if (category === "elliptical") {
    speedValue.style.background = "rgba(241, 196, 15, 0.35)";
  } else {
    speedValue.style.background = "rgba(231, 76, 60, 0.35)";
  }

  updateTrajectoryStatus();
}

function createProjectile() {
  const vx = launchVelocity * (firstCosmicVelocity / V_CIRCULAR);
  const category = getTrajectoryCategory(launchVelocity);

  const colorMap = {
    earth: "#3498db",
    circular: "#2ecc71",
    elliptical: "#f1c40f",
    escape: "#e74c3c",
  };

  return {
    x: cannonX,
    y: cannonY,
    vx,
    vy: 0,
    trail: [],
    active: true,
    trailColor: colorMap[category],
    startTime: Date.now(),
  };
}

function updateProjectile(projectile) {
  if (!projectile.active) return;

  const dx = projectile.x - earthX;
  const dy = projectile.y - earthY;
  const distance = Math.hypot(dx, dy);

  if (distance < earthRadius) {
    projectile.active = false;
    return;
  }

  const accel = gravitationalParameter / (distance * distance);
  const ax = (-accel * dx) / distance;
  const ay = (-accel * dy) / distance;

  const dt = 0.08;
  projectile.vx += ax * dt;
  projectile.vy += ay * dt;
  projectile.x += projectile.vx * dt;
  projectile.y += projectile.vy * dt;

  const now = Date.now();
  const lastPoint = projectile.trail[projectile.trail.length - 1];
  if (!lastPoint || now - lastPoint.time > 25) {
    projectile.trail.push({ x: projectile.x, y: projectile.y, time: now });
  }
  if (projectile.trail.length > 420) {
    projectile.trail.shift();
  }

  const margin = 400;
  if (
    projectile.x < -margin ||
    projectile.x > canvas.width + margin ||
    projectile.y < -margin ||
    projectile.y > canvas.height + margin ||
    now - projectile.startTime > 60000
  ) {
    projectile.active = false;
  }
}

function drawProjectile(projectile) {
  if (!projectile.active) return;

  if (projectile.trail.length > 1) {
    ctx.beginPath();
    ctx.moveTo(projectile.trail[0].x, projectile.trail[0].y);
    for (let i = 1; i < projectile.trail.length; i++) {
      ctx.lineTo(projectile.trail[i].x, projectile.trail[i].y);
    }
    ctx.strokeStyle = `${projectile.trailColor}CC`;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(projectile.x, projectile.y, 7, 0, Math.PI * 2);
  ctx.fillStyle = "#FFD700";
  ctx.fill();

  ctx.beginPath();
  ctx.arc(projectile.x, projectile.y, 11, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 215, 0, 0.7)";
  ctx.lineWidth = 2;
  ctx.stroke();

  if (projectile.trail.length > 2) {
    const tailIndex = Math.max(projectile.trail.length - 18, 0);
    const tailPoint = projectile.trail[tailIndex];
    const gradient = ctx.createLinearGradient(
      projectile.x,
      projectile.y,
      tailPoint.x,
      tailPoint.y,
    );
    gradient.addColorStop(0, "rgba(255, 200, 0, 0.8)");
    gradient.addColorStop(1, "rgba(255, 100, 0, 0)");

    ctx.beginPath();
    ctx.moveTo(projectile.x, projectile.y);
    ctx.lineTo(tailPoint.x, tailPoint.y);
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
}

function animate() {
  drawStaticElements();

  for (const projectile of projectiles) {
    updateProjectile(projectile);
    drawProjectile(projectile);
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
  speedSlider.value = String(V_CIRCULAR);
  launchVelocity = V_CIRCULAR;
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
