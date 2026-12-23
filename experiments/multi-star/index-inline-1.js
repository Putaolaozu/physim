const canvas = document.getElementById("simulation-canvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("start-btn");
const resetBtn = document.getElementById("reset-btn");
const speedBtn = document.getElementById("speed-btn");
const speedDisplay = document.getElementById("speed-display");
const statusDisplay = document.getElementById("status");
const physicsInfo = document.getElementById("physics-info");
const systemBtns = document.querySelectorAll(".system-btn");

const centerLabel = document.getElementById("center-label");
const star1Label = document.getElementById("star1-label");
const star2Label = document.getElementById("star2-label");
const star3Label = document.getElementById("star3-label");
const star4Label = document.getElementById("star4-label");
const canvasContainer = document.getElementById("canvas-container");

const simulationState = {
  systemType: "binary-basic",
  isRunning: false,
  currentAngle: 0,
  animationId: null,
  centerX: 0,
  centerY: 0,
  scale: 50,
  angularSpeed: 0.02,
  speedLevel: 1,
  // 双星（基础型）
  m1: 2,
  m2: 1,
  r1: 2,
  r2: 4,
  // 双星（等质量）
  m_eq: 2,
  r_eq: 3,
  // 三星（正三角形）
  m3_tri: 2,
  tri_side: 4.5,
  // 三星（共线型）
  m_center: 3,
  m_side: 2,
  r_linear: 3,
  // 四星（正方形）
  m4_square: 1.5,
  square_side: 3,
};

const SYSTEM_NAMES = {
  "binary-basic": "双星系统（基础型）",
  "binary-equal": "双星系统（等质量）",
  "triple-triangle": "三星系统（正三角形）",
  "triple-linear": "三星系统（共线型）",
  "quad-square": "四星系统（正方形）",
};

function initCanvas() {
  const rect = canvasContainer.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
  simulationState.centerX = canvas.width / 2;
  simulationState.centerY = canvas.height / 2;
}

function initSimulation() {
  initCanvas();
  if (simulationState.animationId) {
    cancelAnimationFrame(simulationState.animationId);
  }

  simulationState.isRunning = false;
  simulationState.currentAngle = 0;
  simulationState.animationId = null;
  startBtn.textContent = "开始";

  star3Label.style.display = "none";
  star4Label.style.display = "none";

  switch (simulationState.systemType) {
    case "triple-triangle":
    case "triple-linear":
      star3Label.style.display = "block";
      break;
    case "quad-square":
      star3Label.style.display = "block";
      star4Label.style.display = "block";
      break;
  }

  updatePhysicsInfo(simulationState.systemType);
  drawFrame();
  updateStatus();
  updateSpeedDisplay();
}

function updatePhysicsInfo(type) {
  const tpl = document.getElementById(`tpl-${type}`);
  if (!tpl) return;
  physicsInfo.replaceChildren(tpl.content.cloneNode(true));

  if (window.MathJax && MathJax.typesetPromise) {
    MathJax.typesetPromise([physicsInfo]).catch((err) =>
      console.error("MathJax渲染失败:", err),
    );
  }
}

function updateSpeedDisplay() {
  const labels = ["慢速", "正常", "快速"];
  const speeds = [0.01, 0.02, 0.03];
  const idx = simulationState.speedLevel - 1;

  speedDisplay.textContent = `当前速度：${labels[idx]} (角速度 ${speeds[idx].toFixed(2)} rad/帧)`;
  speedBtn.textContent = `调速 (×${simulationState.speedLevel})`;
  simulationState.angularSpeed = speeds[idx];
}

function updateStatus() {
  const stateText = simulationState.isRunning ? "运行中" : "就绪";
  statusDisplay.textContent = `当前状态：${stateText} | 系统：${SYSTEM_NAMES[simulationState.systemType]}`;
}

function animate() {
  simulationState.animationId = requestAnimationFrame(animate);
  if (simulationState.isRunning) {
    simulationState.currentAngle += simulationState.angularSpeed;
    if (simulationState.currentAngle > Math.PI * 2) {
      simulationState.currentAngle -= Math.PI * 2;
    }
    drawFrame();
  }
}

function drawFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  const angle = simulationState.currentAngle;
  switch (simulationState.systemType) {
    case "binary-basic":
      drawBinaryBasic(angle);
      break;
    case "binary-equal":
      drawBinaryEqual(angle);
      break;
    case "triple-triangle":
      drawTripleTriangle(angle);
      break;
    case "triple-linear":
      drawTripleLinear(angle);
      break;
    case "quad-square":
      drawQuadSquare(angle);
      break;
  }

  updateLabels();
}

function drawGrid() {
  const { centerX, centerY, scale } = simulationState;
  ctx.strokeStyle = "rgba(50, 50, 100, 0.3)";
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(0, centerY);
  ctx.lineTo(canvas.width, centerY);
  ctx.moveTo(centerX, 0);
  ctx.lineTo(centerX, canvas.height);
  ctx.stroke();

  ctx.setLineDash([4, 4]);
  const maxR = Math.min(centerX, centerY) - 20;
  for (let r = scale; r < maxR; r += scale) {
    ctx.beginPath();
    ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawStar(x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawCenter(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ff8a00";
  ctx.fill();
  ctx.strokeStyle = "white";
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawOrbit(x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(100, 150, 255, 0.3)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawLine(x1, y1, x2, y2, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function setLabelPos(el, x, y, offsetX = 12, offsetY = 12) {
  el.style.left = `${x + offsetX}px`;
  el.style.top = `${y + offsetY}px`;
}

function updateLabels() {
  const {
    centerX,
    centerY,
    scale,
    currentAngle: a,
    systemType,
  } = simulationState;
  setLabelPos(centerLabel, centerX, centerY, 10, 10);

  switch (systemType) {
    case "binary-basic": {
      const x1 = centerX - simulationState.r1 * scale * Math.cos(a);
      const y1 = centerY - simulationState.r1 * scale * Math.sin(a);
      const x2 = centerX + simulationState.r2 * scale * Math.cos(a);
      const y2 = centerY + simulationState.r2 * scale * Math.sin(a);
      setLabelPos(star1Label, x1, y1, 10, 10);
      setLabelPos(star2Label, x2, y2, 10, 10);
      break;
    }
    case "binary-equal": {
      const x1 = centerX - simulationState.r_eq * scale * Math.cos(a);
      const y1 = centerY - simulationState.r_eq * scale * Math.sin(a);
      const x2 = centerX + simulationState.r_eq * scale * Math.cos(a);
      const y2 = centerY + simulationState.r_eq * scale * Math.sin(a);
      setLabelPos(star1Label, x1, y1, 10, 10);
      setLabelPos(star2Label, x2, y2, 10, 10);
      break;
    }
    case "triple-triangle": {
      const r = (simulationState.tri_side * scale) / Math.sqrt(3);
      const angles = [a, a + (2 * Math.PI) / 3, a + (4 * Math.PI) / 3];
      const labels = [star1Label, star2Label, star3Label];
      angles.forEach((ang, i) => {
        setLabelPos(
          labels[i],
          centerX + r * Math.cos(ang),
          centerY + r * Math.sin(ang),
          10,
          10,
        );
      });
      break;
    }
    case "triple-linear": {
      const r = simulationState.r_linear * scale;
      setLabelPos(
        star1Label,
        centerX + r * Math.cos(a),
        centerY + r * Math.sin(a),
        10,
        10,
      );
      setLabelPos(star2Label, centerX, centerY, 10, 10);
      setLabelPos(
        star3Label,
        centerX + r * Math.cos(a + Math.PI),
        centerY + r * Math.sin(a + Math.PI),
        10,
        10,
      );
      break;
    }
    case "quad-square": {
      const r = (simulationState.square_side * scale) / Math.sqrt(2);
      const angles = [a, a + Math.PI / 2, a + Math.PI, a + (3 * Math.PI) / 2];
      const labels = [star1Label, star2Label, star3Label, star4Label];
      angles.forEach((ang, i) => {
        setLabelPos(
          labels[i],
          centerX + r * Math.cos(ang),
          centerY + r * Math.sin(ang),
          10,
          10,
        );
      });
      break;
    }
  }
}

function drawBinaryBasic(a) {
  const { centerX, centerY, scale, m1, m2, r1, r2 } = simulationState;
  const x1 = centerX - r1 * scale * Math.cos(a);
  const y1 = centerY - r1 * scale * Math.sin(a);
  const x2 = centerX + r2 * scale * Math.cos(a);
  const y2 = centerY + r2 * scale * Math.sin(a);

  drawOrbit(centerX, centerY, r1 * scale);
  drawOrbit(centerX, centerY, r2 * scale);
  drawStar(x1, y1, m1 * 8, "#ff4757");
  drawStar(x2, y2, m2 * 8, "#2ed573");
  drawCenter(centerX, centerY);
  drawLine(x1, y1, x2, y2, "rgba(255, 255, 255, 0.5)");
}

function drawBinaryEqual(a) {
  const { centerX, centerY, scale, m_eq, r_eq } = simulationState;
  const x1 = centerX - r_eq * scale * Math.cos(a);
  const y1 = centerY - r_eq * scale * Math.sin(a);
  const x2 = centerX + r_eq * scale * Math.cos(a);
  const y2 = centerY + r_eq * scale * Math.sin(a);

  drawOrbit(centerX, centerY, r_eq * scale);
  drawStar(x1, y1, m_eq * 8, "#ff4757");
  drawStar(x2, y2, m_eq * 8, "#2ed573");
  drawCenter(centerX, centerY);
  drawLine(x1, y1, x2, y2, "rgba(255, 255, 255, 0.5)");
}

function drawTripleTriangle(a) {
  const { centerX, centerY, scale, m3_tri, tri_side } = simulationState;
  const r = (tri_side * scale) / Math.sqrt(3);
  const angles = [a, a + (2 * Math.PI) / 3, a + (4 * Math.PI) / 3];
  const pts = angles.map((ang) => ({
    x: centerX + r * Math.cos(ang),
    y: centerY + r * Math.sin(ang),
  }));

  drawOrbit(centerX, centerY, r);
  drawStar(pts[0].x, pts[0].y, m3_tri * 8, "#ff4757");
  drawStar(pts[1].x, pts[1].y, m3_tri * 8, "#2ed573");
  drawStar(pts[2].x, pts[2].y, m3_tri * 8, "#3797ef");
  drawCenter(centerX, centerY);
  drawLine(pts[0].x, pts[0].y, pts[1].x, pts[1].y, "rgba(255, 255, 255, 0.5)");
  drawLine(pts[1].x, pts[1].y, pts[2].x, pts[2].y, "rgba(255, 255, 255, 0.5)");
  drawLine(pts[2].x, pts[2].y, pts[0].x, pts[0].y, "rgba(255, 255, 255, 0.5)");
}

function drawTripleLinear(a) {
  const { centerX, centerY, scale, m_center, m_side, r_linear } =
    simulationState;
  const r = r_linear * scale;
  const x1 = centerX + r * Math.cos(a);
  const y1 = centerY + r * Math.sin(a);
  const x3 = centerX + r * Math.cos(a + Math.PI);
  const y3 = centerY + r * Math.sin(a + Math.PI);

  drawOrbit(centerX, centerY, r);
  drawStar(x1, y1, m_side * 8, "#ff4757");
  drawStar(centerX, centerY, m_center * 8, "#2ed573");
  drawStar(x3, y3, m_side * 8, "#3797ef");
  drawCenter(centerX, centerY);
  drawLine(x1, y1, centerX, centerY, "rgba(255, 255, 255, 0.5)");
  drawLine(centerX, centerY, x3, y3, "rgba(255, 255, 255, 0.5)");
}

function drawQuadSquare(a) {
  const { centerX, centerY, scale, m4_square, square_side } = simulationState;
  const r = (square_side * scale) / Math.sqrt(2);
  const angles = [a, a + Math.PI / 2, a + Math.PI, a + (3 * Math.PI) / 2];
  const pts = angles.map((ang) => ({
    x: centerX + r * Math.cos(ang),
    y: centerY + r * Math.sin(ang),
  }));
  const colors = ["#ff4757", "#2ed573", "#3797ef", "#ffa502"];

  drawOrbit(centerX, centerY, r);
  pts.forEach((p, i) => drawStar(p.x, p.y, m4_square * 8, colors[i]));
  drawCenter(centerX, centerY);
  for (let i = 0; i < 4; i++) {
    const next = pts[(i + 1) % 4];
    drawLine(pts[i].x, pts[i].y, next.x, next.y, "rgba(255, 255, 255, 0.5)");
  }
}

startBtn.addEventListener("click", () => {
  simulationState.isRunning = !simulationState.isRunning;
  if (simulationState.isRunning) {
    startBtn.textContent = "暂停";
    animate();
  } else {
    startBtn.textContent = "开始";
  }
  updateStatus();
});

resetBtn.addEventListener("click", initSimulation);

speedBtn.addEventListener("click", () => {
  simulationState.speedLevel = (simulationState.speedLevel % 3) + 1;
  updateSpeedDisplay();
});

systemBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    systemBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    simulationState.systemType = btn.dataset.system;
    initSimulation();
  });
});

window.addEventListener("resize", initSimulation);
window.addEventListener("load", initSimulation);
