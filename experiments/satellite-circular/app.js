const orbitCanvas = document.getElementById("orbitCanvas");
const ctx = orbitCanvas.getContext("2d");

const heightControl = document.getElementById("heightControl");
const heightValue = document.getElementById("heightValue");
const currentHeight = document.getElementById("currentHeight");
const speedControl = document.getElementById("speedControl");
const speedValue = document.getElementById("speedValue");

const linearVelocityEl = document.getElementById("linearVelocity");
const angularVelocityEl = document.getElementById("angularVelocity");
const accelerationEl = document.getElementById("acceleration");
const orbitalPeriodEl = document.getElementById("orbitalPeriod");
const orbitRadiusEl = document.getElementById("orbitRadius");

// 物理常量
const G = 6.6743e-11; // 万有引力常量 (N·m²/kg²)
const M = 5.97e24; // 地球质量 (kg)
const R = 6371000; // 地球半径 (m)

let currentOrbitHeight = 500; // km
let animationSpeed = 1;
let time = 0;
let animationId = null;

function resizeCanvas() {
  const parent = orbitCanvas.parentElement;
  orbitCanvas.width = parent.clientWidth;
  orbitCanvas.height = parent.clientHeight;
}

window.addEventListener("load", () => {
  resizeCanvas();
  startAnimation();

  window.addEventListener("resize", () => {
    resizeCanvas();
  });

  heightControl.addEventListener("input", () => {
    currentOrbitHeight = parseInt(heightControl.value, 10);
    heightValue.textContent = currentOrbitHeight;
    currentHeight.textContent = currentOrbitHeight;
    updateSatelliteParameters();
  });

  speedControl.addEventListener("input", () => {
    animationSpeed = parseFloat(speedControl.value);
    speedValue.textContent = animationSpeed.toFixed(1);
  });
});

function startAnimation() {
  if (animationId) cancelAnimationFrame(animationId);
  animate();
}

function animate() {
  ctx.clearRect(0, 0, orbitCanvas.width, orbitCanvas.height);
  drawBackground();
  drawEarth();
  drawSatellite();
  time += 0.005 * animationSpeed;
  animationId = requestAnimationFrame(animate);
}

function drawBackground() {
  ctx.strokeStyle = "rgba(58, 75, 159, 0.15)";
  ctx.lineWidth = 1;
  const gridSize = 40;

  for (let x = 0; x < orbitCanvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, orbitCanvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < orbitCanvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(orbitCanvas.width, y);
    ctx.stroke();
  }
}

function drawEarth() {
  const centerX = orbitCanvas.width / 2;
  const centerY = orbitCanvas.height / 2;
  const minDim = Math.min(orbitCanvas.width, orbitCanvas.height);
  const earthRadius = minDim * 0.1;

  // 大气层光晕
  const glowGrad = ctx.createRadialGradient(
    centerX,
    centerY,
    earthRadius * 0.8,
    centerX,
    centerY,
    earthRadius * 1.6,
  );
  glowGrad.addColorStop(0, "rgba(60, 120, 255, 0.1)");
  glowGrad.addColorStop(0.5, "rgba(60, 120, 255, 0.3)");
  glowGrad.addColorStop(1, "rgba(60, 120, 255, 0)");

  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(centerX, centerY, earthRadius * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // 地球本体
  const earthGrad = ctx.createRadialGradient(
    centerX - earthRadius * 0.3,
    centerY - earthRadius * 0.3,
    0,
    centerX,
    centerY,
    earthRadius,
  );
  earthGrad.addColorStop(0, "#4facfe");
  earthGrad.addColorStop(0.5, "#00f2fe");
  earthGrad.addColorStop(1, "#0066cc");

  ctx.fillStyle = earthGrad;
  ctx.beginPath();
  ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
  ctx.fill();

  // 地球轮廓与纬线示意
  ctx.strokeStyle = "rgba(255, 255, 255, 0.2)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(centerX, centerY, earthRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    centerX,
    centerY,
    earthRadius,
    earthRadius * 0.3,
    -0.2,
    0,
    Math.PI * 2,
  );
  ctx.stroke();
}

function drawSatellite() {
  const centerX = orbitCanvas.width / 2;
  const centerY = orbitCanvas.height / 2;
  const minDim = Math.min(orbitCanvas.width, orbitCanvas.height);

  const earthRadius = minDim * 0.1;
  const maxOrbitRadius = (minDim / 2) * 0.95;
  const minOrbitRadius = earthRadius * 1.1;
  const scalePerKm = (maxOrbitRadius - minOrbitRadius) / 40000;
  const orbitRadiusPx = minOrbitRadius + currentOrbitHeight * scalePerKm;

  const omega = calculateAngularVelocity(currentOrbitHeight);
  const angle = time * omega * 200;

  const satX = centerX + orbitRadiusPx * Math.cos(angle);
  const satY = centerY + orbitRadiusPx * Math.sin(angle);

  // 轨道虚线
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(centerX, centerY, orbitRadiusPx, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 卫星太阳能板与本体
  const satSize = Math.max(4, minDim * 0.006);
  ctx.fillStyle = "#00ffff";
  ctx.save();
  ctx.translate(satX, satY);
  ctx.rotate(angle);
  ctx.fillRect(-satSize * 0.5, -satSize * 1.6, satSize, satSize * 3.2);
  ctx.restore();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(satX, satY, satSize, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "#00ffff";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(satX, satY, satSize, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 切向速度矢量箭头
  const arrowLen = Math.max(20, minDim * 0.04);
  const tangentAngle = angle + Math.PI / 2;
  const tipX = satX + arrowLen * Math.cos(tangentAngle);
  const tipY = satY + arrowLen * Math.sin(tangentAngle);

  ctx.strokeStyle = "#ffaa00";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(satX, satY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  const headLen = 8;
  ctx.fillStyle = "#ffaa00";
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(
    tipX - headLen * Math.cos(tangentAngle - Math.PI / 6),
    tipY - headLen * Math.sin(tangentAngle - Math.PI / 6),
  );
  ctx.lineTo(
    tipX - headLen * Math.cos(tangentAngle + Math.PI / 6),
    tipY - headLen * Math.sin(tangentAngle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();

  // 半径连线
  ctx.strokeStyle = "rgba(77, 127, 255, 0.3)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(centerX, centerY);
  ctx.lineTo(satX, satY);
  ctx.stroke();
}

function calculateLinearVelocity(heightKm) {
  const r = R + heightKm * 1000;
  return Math.sqrt((G * M) / r);
}

function calculateAngularVelocity(heightKm) {
  const v = calculateLinearVelocity(heightKm);
  const r = R + heightKm * 1000;
  return v / r;
}

function calculateAcceleration(heightKm) {
  const v = calculateLinearVelocity(heightKm);
  const r = R + heightKm * 1000;
  return (v * v) / r;
}

function calculateOrbitalPeriod(heightKm) {
  const v = calculateLinearVelocity(heightKm);
  const r = R + heightKm * 1000;
  return (2 * Math.PI * r) / v;
}

function updateSatelliteParameters() {
  const vKmS = calculateLinearVelocity(currentOrbitHeight) / 1000;
  const omega = calculateAngularVelocity(currentOrbitHeight);
  const acc = calculateAcceleration(currentOrbitHeight);
  const periodHours = calculateOrbitalPeriod(currentOrbitHeight) / 3600;
  const radiusKm = (R + currentOrbitHeight * 1000) / 1000;

  linearVelocityEl.textContent = vKmS.toFixed(2);

  if (omega >= 0.001) {
    angularVelocityEl.textContent = (omega * 1000).toFixed(2);
    angularVelocityEl.nextElementSibling.textContent = " ×10⁻³ rad/s";
  } else {
    angularVelocityEl.textContent = (omega * 1e6).toFixed(2);
    angularVelocityEl.nextElementSibling.textContent = " ×10⁻⁶ rad/s";
  }

  accelerationEl.textContent = acc.toFixed(2);

  if (periodHours < 24) {
    orbitalPeriodEl.textContent = periodHours.toFixed(2);
    orbitalPeriodEl.nextElementSibling.textContent = " 小时";
  } else {
    orbitalPeriodEl.textContent = (periodHours / 24).toFixed(2);
    orbitalPeriodEl.nextElementSibling.textContent = " 天";
  }

  orbitRadiusEl.textContent = Math.round(radiusKm);
}

updateSatelliteParameters();
