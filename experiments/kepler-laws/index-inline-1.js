const canvas = document.getElementById("orbitCanvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
}

let width = 0;
let height = 0;
let centerX = 0;
let centerY = 0;
let semiMajorAxis = 0;
let semiMinorAxis = 0;
let eccentricity = 0.7;
let planetAngle = 0;
let animationSpeed = 1;
let showAreas = true;
let areaSwept = [];
let lastTime = 0;
let isPaused = false;
let animationId = null;

const colors = {
  sun: "#FFD700",
  sunGlow: "rgba(255, 215, 0, 0.5)",
  planet: "#4D9DE0",
  planetGlow: "rgba(77, 157, 224, 0.4)",
  orbit: "rgba(100, 200, 255, 0.7)",
  areas: [
    "rgba(255, 100, 100, 0.5)",
    "rgba(100, 200, 255, 0.5)",
    "rgba(100, 255, 150, 0.5)",
    "rgba(255, 200, 100, 0.5)",
  ],
  specialPoint: {
    aphelion: "#64c8ff",
    perihelion: "#ff6464",
  },
};

function init() {
  resizeCanvas();
  width = canvas.width;
  height = canvas.height;
  centerX = width / 2;
  centerY = height / 2;
  semiMajorAxis = Math.min(width, height) * 0.38;
  semiMinorAxis = semiMajorAxis * Math.sqrt(1 - eccentricity * eccentricity);
  areaSwept = [];

  if (!isPaused) {
    if (animationId) cancelAnimationFrame(animationId);
    lastTime = 0;
    animationId = requestAnimationFrame(animate);
  }
}

function getPlanetPosition(angle) {
  const xOffset = semiMajorAxis * Math.cos(angle);
  const yOffset = semiMinorAxis * Math.sin(angle);
  const focalDistance = semiMajorAxis * eccentricity;

  return {
    x: centerX + xOffset,
    y: centerY + yOffset,
    focusX: centerX - focalDistance,
    focusY: centerY,
  };
}

function getDistanceToSun(pos) {
  return Math.hypot(pos.x - pos.focusX, pos.y - pos.focusY);
}

function getRelativeVelocity(pos) {
  const distance = getDistanceToSun(pos);
  return (semiMajorAxis * 0.5) / distance;
}

function drawScene(pos) {
  ctx.clearRect(0, 0, width, height);

  // 椭圆轨道
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    centerY,
    semiMajorAxis,
    semiMinorAxis,
    0,
    0,
    Math.PI * 2,
  );
  const orbitGrad = ctx.createLinearGradient(
    0,
    centerY - semiMinorAxis,
    0,
    centerY + semiMinorAxis,
  );
  orbitGrad.addColorStop(0, "rgba(100, 200, 255, 0.8)");
  orbitGrad.addColorStop(0.5, "rgba(100, 200, 255, 0.5)");
  orbitGrad.addColorStop(1, "rgba(100, 200, 255, 0.8)");
  ctx.strokeStyle = orbitGrad;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 扫过面积（开普勒第二定律）
  if (showAreas && areaSwept.length > 0) {
    for (let i = 0; i < areaSwept.length; i++) {
      const sector = areaSwept[i];
      ctx.beginPath();
      ctx.moveTo(sector.sunX, sector.sunY);
      ctx.lineTo(sector.startX, sector.startY);
      ctx.lineTo(sector.endX, sector.endY);
      ctx.closePath();
      ctx.fillStyle = colors.areas[i % colors.areas.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // 太阳光晕与本体
  ctx.beginPath();
  ctx.arc(pos.focusX, pos.focusY, 34, 0, Math.PI * 2);
  const sunGlowGrad = ctx.createRadialGradient(
    pos.focusX,
    pos.focusY,
    0,
    pos.focusX,
    pos.focusY,
    34,
  );
  sunGlowGrad.addColorStop(0, "rgba(255, 215, 0, 0.8)");
  sunGlowGrad.addColorStop(1, "rgba(255, 215, 0, 0)");
  ctx.fillStyle = sunGlowGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pos.focusX, pos.focusY, 18, 0, Math.PI * 2);
  const sunGrad = ctx.createRadialGradient(
    pos.focusX - 5,
    pos.focusY - 5,
    0,
    pos.focusX,
    pos.focusY,
    18,
  );
  sunGrad.addColorStop(0, "#FFEC8B");
  sunGrad.addColorStop(1, "#FFD700");
  ctx.fillStyle = sunGrad;
  ctx.fill();

  // 太阳-行星连线
  ctx.beginPath();
  ctx.moveTo(pos.focusX, pos.focusY);
  ctx.lineTo(pos.x, pos.y);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 行星光晕与本体
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 18, 0, Math.PI * 2);
  const planetGlowGrad = ctx.createRadialGradient(
    pos.x,
    pos.y,
    0,
    pos.x,
    pos.y,
    18,
  );
  planetGlowGrad.addColorStop(0, "rgba(77, 157, 224, 0.6)");
  planetGlowGrad.addColorStop(1, "rgba(77, 157, 224, 0)");
  ctx.fillStyle = planetGlowGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(pos.x, pos.y, 10, 0, Math.PI * 2);
  const planetGrad = ctx.createRadialGradient(
    pos.x - 3,
    pos.y - 3,
    0,
    pos.x,
    pos.y,
    10,
  );
  planetGrad.addColorStop(0, "#7ab4e6");
  planetGrad.addColorStop(1, "#4D9DE0");
  ctx.fillStyle = planetGrad;
  ctx.fill();

  // 文字标注
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  ctx.font = "18px Arial";
  ctx.fillText("太阳", pos.focusX - 18, pos.focusY - 26);
  ctx.fillText("行星", pos.x + 14, pos.y - 10);

  drawSpecialPoints();
}

function drawSpecialPoints() {
  // 远日点（angle = 0，距离左侧焦点最远）
  const aphelion = getPlanetPosition(0);
  ctx.beginPath();
  ctx.arc(aphelion.x, aphelion.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = colors.specialPoint.aphelion;
  ctx.fill();
  ctx.font = "bold 16px Arial";
  ctx.fillText("远日点（速度最慢）", aphelion.x - 135, aphelion.y - 18);
  ctx.beginPath();
  ctx.moveTo(aphelion.x - 10, aphelion.y - 10);
  ctx.lineTo(aphelion.x - 30, aphelion.y - 15);
  ctx.strokeStyle = colors.specialPoint.aphelion;
  ctx.lineWidth = 2;
  ctx.stroke();

  // 近日点（angle = π，距离左侧焦点最近）
  const perihelion = getPlanetPosition(Math.PI);
  ctx.beginPath();
  ctx.arc(perihelion.x, perihelion.y, 6, 0, Math.PI * 2);
  ctx.fillStyle = colors.specialPoint.perihelion;
  ctx.fill();
  ctx.font = "bold 16px Arial";
  ctx.fillText("近日点（速度最快）", perihelion.x + 12, perihelion.y - 18);
  ctx.beginPath();
  ctx.moveTo(perihelion.x + 10, perihelion.y - 10);
  ctx.lineTo(perihelion.x + 30, perihelion.y - 15);
  ctx.strokeStyle = colors.specialPoint.perihelion;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function updateDataDisplay(pos, distance) {
  const deg = ((((planetAngle * 180) / Math.PI) % 360) + 360) % 360;
  let positionLabel = "轨道中部";
  if (deg < 30 || deg > 330) {
    positionLabel = "远日点附近";
  } else if (deg > 150 && deg < 210) {
    positionLabel = "近日点附近";
  }

  document.getElementById("position").textContent = positionLabel;
  document.getElementById("velocity").textContent =
    getRelativeVelocity(pos).toFixed(2);
  document.getElementById("distance").textContent = Math.round(distance);
  document.getElementById("area").textContent = (
    (Math.PI * semiMajorAxis * semiMinorAxis) /
    1000
  ).toFixed(2);
}

function animate(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const delta = timestamp - lastTime;
  lastTime = timestamp;
  if (isPaused) return;

  const prevPos = getPlanetPosition(planetAngle);
  const distance = getDistanceToSun(prevPos);
  const angularStep =
    (0.005 * animationSpeed * (semiMajorAxis * 0.5)) / distance;
  planetAngle += angularStep;

  if (showAreas && timestamp % 600 < delta) {
    const currPos = getPlanetPosition(planetAngle);
    if (areaSwept.length >= 4) areaSwept.shift();
    areaSwept.push({
      sunX: currPos.focusX,
      sunY: currPos.focusY,
      startX: prevPos.x,
      startY: prevPos.y,
      endX: currPos.x,
      endY: currPos.y,
    });
  }

  drawScene(prevPos);
  updateDataDisplay(prevPos, distance);
  animationId = requestAnimationFrame(animate);
}

// 控件事件绑定
document.getElementById("eccentricity").addEventListener("input", function () {
  eccentricity = parseFloat(this.value);
  document.getElementById("ecc-value").textContent = eccentricity.toFixed(2);
  init();
});

document.getElementById("speed").addEventListener("input", function () {
  animationSpeed = parseFloat(this.value);
  const labels = ["慢速", "正常", "快速"];
  document.getElementById("speed-value").textContent =
    animationSpeed < 0.8
      ? labels[0]
      : animationSpeed < 1.2
        ? labels[1]
        : labels[2];
});

document.getElementById("showAreas").addEventListener("input", function () {
  showAreas = parseInt(this.value, 10) === 1;
  document.getElementById("areas-value").textContent = showAreas ? "是" : "否";
  if (!showAreas) areaSwept = [];
});

const pauseBtn = document.getElementById("pauseBtn");
pauseBtn.addEventListener("click", function () {
  isPaused = !isPaused;
  if (isPaused) {
    pauseBtn.innerHTML = '<i class="fas fa-play"></i> 继续动画';
    pauseBtn.style.background = "linear-gradient(to right, #00c853, #64dd17)";
  } else {
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停动画';
    pauseBtn.style.background = "linear-gradient(to right, #4facfe, #00f2fe)";
    lastTime = 0;
    animationId = requestAnimationFrame(animate);
  }
});

document.getElementById("resetBtn").addEventListener("click", function () {
  planetAngle = 0;
  areaSwept = [];
  isPaused = false;
  pauseBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停动画';
  pauseBtn.style.background = "linear-gradient(to right, #4facfe, #00f2fe)";
  init();
});

const lawTabs = document.querySelectorAll(".law-tab");
lawTabs.forEach((tab) => {
  tab.addEventListener("click", function () {
    lawTabs.forEach((t) => t.classList.remove("active"));
    this.classList.add("active");

    const law = this.getAttribute("data-law");
    document.getElementById("first-law-desc").style.display = "none";
    document.getElementById("second-law-desc").style.display = "none";
    document.getElementById("third-law-desc").style.display = "none";
    document.getElementById(`${law}-law-desc`).style.display = "block";
  });
});

window.addEventListener("load", init);
window.addEventListener("resize", init);
