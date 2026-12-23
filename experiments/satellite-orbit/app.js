// 1. MathJax 配置（原 index-inline-1_2.js）
window.MathJax = {
  tex: {
    inlineMath: [
      ["$", "$"],
      ["\\(", "\\)"],
    ],
  },
  svg: { fontCache: "global" },
};

// 2. 轨道与仿真常量（原 index-inline-2.js）
const rootStyles = getComputedStyle(document.documentElement);
const COLOR_ORBIT1 =
  rootStyles.getPropertyValue("--orbit1-color").trim() || "rgb(59, 130, 246)";
const COLOR_ORBIT2 =
  rootStyles.getPropertyValue("--orbit2-color").trim() || "rgb(245, 158, 11)";
const COLOR_ORBIT3 =
  rootStyles.getPropertyValue("--orbit3-color").trim() || "rgb(16, 185, 129)";

const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");
const wrapper = document.getElementById("canvasWrapper");

let CX = 0;
let CY = 0;

// 轨道半径与引力参数（像素坐标系）
const GM = 398600;
const R1 = 110;
const R3 = 220;
const A_ELLIPSE = (R1 + R3) / 2;
const E_ELLIPSE = (R3 - R1) / (R3 + R1);
const P_ELLIPSE = R1 * (1 + E_ELLIPSE);

const V1 = Math.sqrt(GM / R1);
const H1 = R1 * V1;
const V2_A = Math.sqrt(GM * (2 / R1 - 1 / A_ELLIPSE));
const H2 = R1 * V2_A;
const V3 = Math.sqrt(GM / R3);
const H3 = R3 * V3;

const ORBIT_LOW = 1;
const ORBIT_TRANSFER = 2;
const ORBIT_HIGH = 3;

let currentOrbit = ORBIT_LOW;
let theta = 0;
let pendingAction = null;
let flameAlpha = 0;
let flameScale = 1;

const BASE_TIME_STEP = 0.002;
let timeScale = 1;
let isPaused = false;
let simTime = 0;

const vHistory = [];
const TIME_WINDOW = 20;

const chartCanvas = document.getElementById("vChart");
const chartCtx = chartCanvas.getContext("2d");
const telemetryBar = document.getElementById("telemetryBar");
const elV = document.getElementById("val-v");
const elA = document.getElementById("val-a");
const elE = document.getElementById("val-e");
const elF = document.getElementById("val-f");
const statusText = document.getElementById("status-text");

function toRgba(color, alpha) {
  if (!color) return `rgba(255, 255, 255, ${alpha})`;
  if (color.startsWith("rgba(")) {
    return color.replace(/,\s*[\d.]+\)$/, `, ${alpha})`);
  }
  if (color.startsWith("rgb(")) {
    return color.replace("rgb(", "rgba(").replace(")", `, ${alpha})`);
  }
  return color;
}

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  const rect = wrapper.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  CX = rect.width / 2;
  CY = rect.height / 2;

  const chartRect = chartCanvas.parentElement.getBoundingClientRect();
  chartCanvas.width = chartRect.width * dpr;
  chartCanvas.height = chartRect.height * dpr;
  chartCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function getRadius(orbit, angle) {
  if (orbit === ORBIT_LOW) return R1;
  if (orbit === ORBIT_HIGH) return R3;
  return P_ELLIPSE / (1 + E_ELLIPSE * Math.cos(angle));
}

function togglePause() {
  isPaused = !isPaused;
  const btnPause = document.getElementById("btn-pause");
  if (isPaused) {
    btnPause.innerHTML = "▶ 恢复引擎";
    btnPause.classList.add("paused");
    statusText.innerText = "⚠️ 物理引擎已挂起，时间暂停。";
  } else {
    btnPause.innerHTML = "⏸ 暂停引擎";
    btnPause.classList.remove("paused");
    statusText.innerText = pendingAction
      ? "⏳ 指令等待中：卫星正前往变轨点..."
      : "✅ 系统运行中，轨道稳定。";
  }
}

function setTimeScale(scale) {
  timeScale = scale;
  document.querySelectorAll(".btn-time").forEach((btn) => {
    btn.classList.remove("active");
  });
  document.getElementById(`btn-t${scale}`).classList.add("active");
}

function resetSystem() {
  currentOrbit = ORBIT_LOW;
  theta = 0;
  simTime = 0;
  pendingAction = null;
  flameAlpha = 0;
  flameScale = 1;
  vHistory.length = 0;
  isPaused = false;

  const btnPause = document.getElementById("btn-pause");
  btnPause.innerHTML = "⏸ 暂停引擎";
  btnPause.classList.remove("paused");

  setTimeScale(1);
  updateButtons();
  statusText.innerText = "✅ 系统已重置，卫星稳定运行在低圆轨道(Ⅰ)。";
  telemetryBar.style.borderColor = COLOR_ORBIT1;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  chartCtx.clearRect(0, 0, chartCanvas.width, chartCanvas.height);
}

function requestTransfer(action) {
  pendingAction = action;
  statusText.innerHTML = `⏳ <b>预备指令 [${action}]</b> 已注入飞控计算机，等待到达交会点自动点火...`;
  updateButtons();
}

function updateButtons() {
  document.getElementById("btn-a-up").disabled = true;
  document.getElementById("btn-b-up").disabled = true;
  document.getElementById("btn-b-down").disabled = true;
  document.getElementById("btn-a-down").disabled = true;

  if (pendingAction) return;

  if (currentOrbit === ORBIT_LOW) {
    document.getElementById("btn-a-up").disabled = false;
  } else if (currentOrbit === ORBIT_TRANSFER) {
    document.getElementById("btn-b-up").disabled = false;
    document.getElementById("btn-a-down").disabled = false;
  } else if (currentOrbit === ORBIT_HIGH) {
    document.getElementById("btn-b-down").disabled = false;
  }
}

function checkTransfers(_dTheta, angle) {
  if (!pendingAction) return;

  const threshold = 0.08 * timeScale;
  const nearZero = angle < threshold || Math.PI * 2 - angle < threshold;
  const nearPi = Math.abs(angle - Math.PI) < threshold;

  if (pendingAction === "A_UP" && nearZero) {
    executeTransfer(
      ORBIT_TRANSFER,
      0,
      "🔥 A点主引擎点火【加速】，做离心运动，进入椭圆转移轨道。",
      COLOR_ORBIT2,
    );
  } else if (pendingAction === "A_DOWN" && nearZero) {
    executeTransfer(
      ORBIT_LOW,
      0,
      "🔥 A点反向制动【减速】，消除离心趋势，退回低圆轨道。",
      COLOR_ORBIT1,
    );
  } else if (pendingAction === "B_UP" && nearPi) {
    executeTransfer(
      ORBIT_HIGH,
      Math.PI,
      "🔥 B点主引擎点火【加速】，补充动能圆化入轨。",
      COLOR_ORBIT3,
    );
  } else if (pendingAction === "B_DOWN" && nearPi) {
    executeTransfer(
      ORBIT_TRANSFER,
      Math.PI,
      "🔥 B点反向制动【减速】，引力大于所需向心力，跌入转移轨道。",
      COLOR_ORBIT2,
    );
  }
}

function executeTransfer(targetOrbit, targetTheta, message, borderColor) {
  currentOrbit = targetOrbit;
  theta = targetTheta;
  pendingAction = null;
  flameAlpha = 1;
  flameScale = 1;
  statusText.innerHTML = message;
  telemetryBar.style.borderColor = borderColor;
  updateButtons();
  vHistory.push({ t: simTime, v: null, orbit: currentOrbit });
}

function drawOrbit(cx, cy, radius, _startAngle, isActive, color) {
  ctx.save();
  if (isActive) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = isActive ? color : toRgba(color, 0.2);
  ctx.lineWidth = isActive ? 2.5 : 1.5;
  ctx.setLineDash(isActive ? [] : [6, 6]);
  ctx.stroke();
  ctx.restore();
}

function getOrbitColor(orbit) {
  if (orbit === ORBIT_LOW) return COLOR_ORBIT1;
  if (orbit === ORBIT_TRANSFER) return COLOR_ORBIT2;
  return COLOR_ORBIT3;
}

function drawSystem() {
  const dpr = window.devicePixelRatio || 1;
  const viewW = canvas.width / dpr;
  const viewH = canvas.height / dpr;

  ctx.clearRect(0, 0, viewW, viewH);

  // 背景网格
  ctx.strokeStyle = "rgba(255,255,255,0.03)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  const maxSize = Math.max(wrapper.clientWidth, wrapper.clientHeight) * 1.5;
  for (let x = 0; x < maxSize; x += 40) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, maxSize);
  }
  for (let y = 0; y < maxSize; y += 40) {
    ctx.moveTo(0, y);
    ctx.lineTo(maxSize, y);
  }
  ctx.stroke();

  // 轨道Ⅰ、轨道Ⅲ
  drawOrbit(CX, CY, R1, 0, currentOrbit === ORBIT_LOW, COLOR_ORBIT1);
  drawOrbit(CX, CY, R3, 0, currentOrbit === ORBIT_HIGH, COLOR_ORBIT3);

  // 轨道Ⅱ（霍曼椭圆）
  ctx.beginPath();
  for (let angle = 0; angle <= Math.PI * 2 + 0.05; angle += 0.05) {
    const r = P_ELLIPSE / (1 + E_ELLIPSE * Math.cos(angle));
    const x = CX + r * Math.cos(angle);
    const y = CY - r * Math.sin(angle);
    if (angle === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const isEllipseActive = currentOrbit === ORBIT_TRANSFER;
  ctx.strokeStyle = isEllipseActive ? COLOR_ORBIT2 : toRgba(COLOR_ORBIT2, 0.2);
  ctx.lineWidth = isEllipseActive ? 2.5 : 1.5;
  ctx.setLineDash(isEllipseActive ? [] : [6, 6]);
  if (isEllipseActive) {
    ctx.shadowColor = COLOR_ORBIT2;
    ctx.shadowBlur = 12;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // 近地点 A 与远地点 B
  ctx.fillStyle = "#fff";
  ctx.font = "bold 13px sans-serif";

  ctx.beginPath();
  ctx.arc(CX + R1, CY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText("近地点 A", CX + R1 + 10, CY + 4);

  ctx.beginPath();
  ctx.arc(CX - R3, CY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillText("远地点 B", CX - R3 - 68, CY + 4);

  // 中心天体
  ctx.shadowColor = "#3b82f6";
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(CX, CY, 34, 0, Math.PI * 2);
  const planetGrad = ctx.createRadialGradient(CX - 10, CY - 10, 5, CX, CY, 34);
  planetGrad.addColorStop(0, "#93c5fd");
  planetGrad.addColorStop(0.5, "#2563eb");
  planetGrad.addColorStop(1, "#1e3a8a");
  ctx.fillStyle = planetGrad;
  ctx.fill();
  ctx.shadowBlur = 0;

  // 卫星与点火尾焰
  const r = getRadius(currentOrbit, theta);
  const satX = CX + r * Math.cos(theta);
  const satY = CY - r * Math.sin(theta);

  if (flameAlpha > 0 && !isPaused) {
    ctx.shadowColor = "#fbbf24";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(satX, satY, 10 + flameScale * 6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(251, 191, 36, ${flameAlpha * 0.7})`;
    ctx.fill();
    flameAlpha = Math.max(0, flameAlpha - 0.02 * Math.max(1, timeScale / 10));
    flameScale += 0.04;
    ctx.shadowBlur = 0;
  }

  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(satX, satY, 6, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#000";
  ctx.stroke();
  ctx.shadowBlur = 0;

  updateDataAndGraph(r);
}

function updateDataAndGraph(r) {
  const semiMajorAxis =
    currentOrbit === ORBIT_LOW
      ? R1
      : currentOrbit === ORBIT_HIGH
        ? R3
        : A_ELLIPSE;
  const v = Math.sqrt(Math.max(0, GM * (2 / r - 1 / semiMajorAxis)));
  const a = GM / (r * r);
  const energy = -GM / (2 * semiMajorAxis);

  elV.innerText = `${v.toFixed(2)} km/s`;
  elA.innerText = `${a.toFixed(2)} m/s²`;
  elE.innerText = `${energy.toFixed(0)} MJ`;

  const gravityAccel = GM / (r * r);
  const centripetalAccel = (v * v) / r;
  const ratio = centripetalAccel / gravityAccel;

  if (Math.abs(ratio - 1) < 0.05) {
    elF.innerText = "圆周稳定平衡";
    elF.style.color = COLOR_ORBIT3;
  } else if (ratio > 1) {
    elF.innerText = "向外离心趋势";
    elF.style.color = COLOR_ORBIT2;
  } else {
    elF.innerText = "向内向心回落";
    elF.style.color = COLOR_ORBIT1;
  }

  if (!isPaused && Math.floor(simTime * 100) % 2 === 0) {
    vHistory.push({ t: simTime, v, orbit: currentOrbit });
    while (vHistory.length > 0 && vHistory[0].t < simTime - TIME_WINDOW) {
      vHistory.shift();
    }
  }

  drawVTChart();
}

function drawVTChart() {
  const width = chartCanvas.parentElement.clientWidth;
  const height = chartCanvas.parentElement.clientHeight;
  if (!width || !height) return;

  chartCtx.clearRect(0, 0, width, height);

  const vMin = 0;
  const vMax = Math.max(V1 * 1.25, 10);
  const vSpan = vMax - vMin;

  chartCtx.strokeStyle = "rgba(255,255,255,0.08)";
  chartCtx.lineWidth = 1;
  chartCtx.beginPath();
  for (let i = 1; i < 6; i++) {
    const y = height - (i / 6) * height;
    chartCtx.moveTo(0, y);
    chartCtx.lineTo(width, y);
  }
  chartCtx.stroke();

  // v1 / v3 基准线
  chartCtx.strokeStyle = "rgba(255, 255, 255, 0.4)";
  chartCtx.setLineDash([5, 5]);
  chartCtx.beginPath();
  const yV1 = height - ((V1 - vMin) / vSpan) * height;
  chartCtx.moveTo(0, yV1);
  chartCtx.lineTo(width, yV1);

  const yV3 = height - ((V3 - vMin) / vSpan) * height;
  chartCtx.moveTo(0, yV3);
  chartCtx.lineTo(width, yV3);
  chartCtx.stroke();
  chartCtx.setLineDash([]);

  chartCtx.fillStyle = "rgba(255, 255, 255, 0.9)";
  chartCtx.font = "13px sans-serif";
  chartCtx.fillText("v (km/s)", 8, 18);

  chartCtx.fillStyle = "rgba(255, 255, 255, 0.8)";
  chartCtx.font = "12px sans-serif";
  chartCtx.fillText("v1 基准", 8, yV1 - 6);
  chartCtx.fillText("v3 基准", 8, yV3 - 6);

  chartCtx.font = "italic 13px sans-serif";
  chartCtx.fillText("t", width - 18, height - 8);

  if (vHistory.length < 2) return;

  const tStart = Math.max(0, simTime - TIME_WINDOW);
  let drawing = false;
  chartCtx.lineWidth = 2;

  for (let i = 0; i < vHistory.length; i++) {
    const item = vHistory[i];
    if (item.v === null) {
      chartCtx.stroke();
      drawing = false;
      continue;
    }

    const x = ((item.t - tStart) / TIME_WINDOW) * width;
    const y = height - ((item.v - vMin) / vSpan) * height;

    if (!drawing) {
      chartCtx.beginPath();
      chartCtx.strokeStyle = getOrbitColor(item.orbit);
      chartCtx.moveTo(x, y);
      drawing = true;
    } else {
      chartCtx.lineTo(x, y);
      const next = vHistory[i + 1];
      if (next && next.v !== null && next.orbit !== item.orbit) {
        chartCtx.stroke();
        drawing = false;
      }
    }
  }
  chartCtx.stroke();

  const last = vHistory[vHistory.length - 1];
  if (last && last.v !== null) {
    const x = ((last.t - tStart) / TIME_WINDOW) * width;
    const y = height - ((last.v - vMin) / vSpan) * height;
    chartCtx.fillStyle = "#fff";
    chartCtx.shadowColor = getOrbitColor(last.orbit);
    chartCtx.shadowBlur = 10;
    chartCtx.beginPath();
    chartCtx.arc(x, y, 4, 0, Math.PI * 2);
    chartCtx.fill();
    chartCtx.shadowBlur = 0;
  }
}

function loop() {
  if (!isPaused) {
    const steps = Math.min(timeScale, 20);
    for (let i = 0; i < steps; i++) {
      const r = getRadius(currentOrbit, theta);
      const h =
        currentOrbit === ORBIT_LOW ? H1 : currentOrbit === ORBIT_HIGH ? H3 : H2;
      const dTheta = (h / (r * r)) * BASE_TIME_STEP;

      theta += dTheta;
      simTime += BASE_TIME_STEP * (timeScale / steps);

      let wrapped = theta % (Math.PI * 2);
      if (wrapped < 0) wrapped += Math.PI * 2;
      checkTransfers(dTheta, wrapped);
    }
  }

  drawSystem();
  requestAnimationFrame(loop);
}

// 3. 事件绑定（原 index-events.js）
document
  .querySelector('[data-physim-events="e1"]')
  .addEventListener("click", () => {
    requestTransfer("A_UP");
  });
document
  .querySelector('[data-physim-events="e2"]')
  .addEventListener("click", () => {
    requestTransfer("B_UP");
  });
document
  .querySelector('[data-physim-events="e3"]')
  .addEventListener("click", () => {
    requestTransfer("B_DOWN");
  });
document
  .querySelector('[data-physim-events="e4"]')
  .addEventListener("click", () => {
    requestTransfer("A_DOWN");
  });
document
  .querySelector('[data-physim-events="e5"]')
  .addEventListener("click", () => {
    setTimeScale(1);
  });
document
  .querySelector('[data-physim-events="e6"]')
  .addEventListener("click", () => {
    setTimeScale(10);
  });
document
  .querySelector('[data-physim-events="e7"]')
  .addEventListener("click", () => {
    setTimeScale(50);
  });
document
  .querySelector('[data-physim-events="e8"]')
  .addEventListener("click", () => {
    setTimeScale(100);
  });
document
  .querySelector('[data-physim-events="e9"]')
  .addEventListener("click", () => {
    togglePause();
  });
document
  .querySelector('[data-physim-events="e10"]')
  .addEventListener("click", () => {
    resetSystem();
  });

updateButtons();
loop();
