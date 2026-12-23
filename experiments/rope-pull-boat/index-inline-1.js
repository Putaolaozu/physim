const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

const ui = {
  theta: document.getElementById("val-theta"),
  cos: document.getElementById("val-cos"),
  vPerson: document.getElementById("val-vperson"),
  vBoat: document.getElementById("val-vboat"),
  btnStart: document.getElementById("btn-start"),
  btnReset: document.getElementById("btn-reset"),
  slider: document.getElementById("speed-slider"),
  speedVal: document.getElementById("speed-val"),
};

let scene = {
  cliffX: 150,
  cliffHeight: 200,
  waterY: 0,
  pulleyPos: { x: 0, y: 0 },
  boatX: 0,
  initialBoatX: 0,
  personSpeed: 2,
  scale: 1,
};

let isRunning = false;
let animationId;

function resizeCanvas() {
  const container = document.getElementById("canvas-container");
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;

  const baseWidth = 1000;
  const baseHeight = 600;
  scene.scale = Math.min(canvas.width / baseWidth, canvas.height / baseHeight);
  if (scene.scale < 0.5) scene.scale = 0.5;

  const cliffWidth = 150 * scene.scale;
  const cliffHeight = 200 * scene.scale;

  scene.waterY = canvas.height * 0.75;
  scene.pulleyPos = { x: cliffWidth, y: scene.waterY - cliffHeight };
  scene.initialBoatX = canvas.width * 0.8;

  if (!isRunning && scene.boatX === 0) {
    resetSimulation();
  } else {
    draw();
  }
}

function resetSimulation() {
  isRunning = false;
  cancelAnimationFrame(animationId);
  scene.boatX = scene.initialBoatX;
  scene.personSpeed = parseFloat(ui.slider.value);
  draw();
  updateDataDisplay(0);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cliffWidth = 150 * scene.scale;
  const cliffHeight = 200 * scene.scale;
  drawEnvironment(cliffWidth, cliffHeight);

  const waterY = scene.waterY;
  const dx = scene.boatX - scene.pulleyPos.x;
  const dy = waterY - scene.pulleyPos.y;
  const theta = Math.atan2(dy, dx);

  drawBoat(scene.boatX, scene.waterY);

  // 绳索与定滑轮
  ctx.beginPath();
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2 * scene.scale;
  ctx.moveTo(scene.boatX, waterY);
  ctx.lineTo(scene.pulleyPos.x, scene.pulleyPos.y);
  ctx.lineTo(0, scene.pulleyPos.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(
    scene.pulleyPos.x,
    scene.pulleyPos.y,
    10 * scene.scale,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "#7f8c8d";
  ctx.fill();
  ctx.stroke();

  if (scene.boatX > cliffWidth + 20 * scene.scale) {
    drawVectors(scene.boatX, waterY, theta);
    updateDataDisplay(theta);
  }
}

function drawEnvironment(cliffWidth, cliffHeight) {
  // 岸边岩体
  ctx.fillStyle = "#95a5a6";
  ctx.fillRect(0, scene.waterY - cliffHeight, cliffWidth, cliffHeight + 50);

  ctx.fillStyle = "#7f8c8d";
  ctx.fillRect(0, scene.waterY - cliffHeight, cliffWidth, 12 * scene.scale);

  // 水面
  ctx.fillStyle = "#3498db";
  ctx.fillRect(
    cliffWidth,
    scene.waterY,
    canvas.width,
    canvas.height - scene.waterY,
  );
  ctx.fillRect(0, scene.waterY, cliffWidth, canvas.height - scene.waterY);
}

function drawBoat(x, y) {
  ctx.save();
  ctx.translate(x, y);

  const s = 1.2 * scene.scale;
  ctx.scale(s, s);

  // 船体
  ctx.fillStyle = "#e67e22";
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.lineTo(40, 0);
  ctx.lineTo(30, 18);
  ctx.lineTo(-30, 18);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#d35400";
  ctx.lineWidth = 2;
  ctx.stroke();

  // 船舱
  ctx.fillStyle = "#ecf0f1";
  ctx.strokeStyle = "#bdc3c7";
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.lineTo(-10, -14);
  ctx.lineTo(12, -14);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawVectors(x, y, theta) {
  const unitScale = 45 * scene.scale;
  const cosTheta = Math.cos(theta);
  const vBoat = scene.personSpeed / cosTheta;

  // 船速矢量 v_船（水平向左）
  const boatVecLen = vBoat * unitScale * 0.6;
  drawArrow(x, y, x - boatVecLen, y, "#d500f9", 3 * scene.scale, "v船");

  // 沿绳分速度矢量 v_人
  const personVecLen = scene.personSpeed * unitScale * 0.6;
  const ropeDx = scene.pulleyPos.x - x;
  const ropeDy = scene.pulleyPos.y - y;
  const ropeLen = Math.hypot(ropeDx, ropeDy);
  const endX = x + (ropeDx / ropeLen) * personVecLen;
  const endY = y + (ropeDy / ropeLen) * personVecLen;

  drawArrow(x, y, endX, endY, "#f1c40f", 3 * scene.scale, "v人");

  // 垂直绳子方向的分解辅助虚线
  ctx.beginPath();
  ctx.setLineDash([6 * scene.scale, 4 * scene.scale]);
  ctx.strokeStyle = "#555";
  ctx.lineWidth = 1.5 * scene.scale;
  ctx.moveTo(x - boatVecLen, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  ctx.setLineDash([]);

  // 夹角 θ 圆弧与标注
  const arcRadius = 36 * scene.scale;
  ctx.beginPath();
  ctx.arc(x, y, arcRadius, Math.PI, Math.PI + theta);
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 1.5 * scene.scale;
  ctx.stroke();

  const fontSize = Math.max(14, Math.floor(18 * scene.scale));
  ctx.fillStyle = "#333";
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.fillText("θ", x - 52 * scene.scale, y - 14 * scene.scale);
}

function drawArrow(fromX, fromY, toX, toY, color, lineWidth, label) {
  const headLen = 12 * scene.scale;
  const angle = Math.atan2(toY - fromY, toX - fromX);

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(toX, toY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headLen * Math.cos(angle - Math.PI / 6),
    toY - headLen * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    toX - headLen * Math.cos(angle + Math.PI / 6),
    toY - headLen * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();

  if (label) {
    const fontSize = Math.max(14, Math.floor(18 * scene.scale));
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(255,255,255,1)";
    ctx.shadowBlur = 4;

    const labelX = toX + (toX < fromX ? -28 * scene.scale : 10 * scene.scale);
    const labelY = toY + (toY < fromY ? -10 * scene.scale : 18 * scene.scale);
    ctx.fillText(label, labelX, labelY);
    ctx.shadowBlur = 0;
  }
}

function updateDataDisplay(theta) {
  const cosTheta = Math.cos(theta);
  const vBoat = cosTheta > 0.01 ? scene.personSpeed / cosTheta : 0;

  ui.theta.innerText = ((theta * 180) / Math.PI).toFixed(1) + "°";
  ui.cos.innerText = cosTheta.toFixed(3);
  ui.vPerson.innerText = scene.personSpeed.toFixed(1) + " m/s";
  ui.vBoat.innerText = vBoat.toFixed(2) + " m/s";
}

function update() {
  if (!isRunning) return;

  const dx = scene.boatX - scene.pulleyPos.x;
  const dy = scene.waterY - scene.pulleyPos.y;
  const theta = Math.atan2(dy, dx);
  const step = (scene.personSpeed / Math.cos(theta)) * 0.5;

  scene.boatX -= step;

  const cliffWidth = 150 * scene.scale;
  if (scene.boatX < cliffWidth + 20 * scene.scale || theta > Math.PI * 0.4) {
    isRunning = false;
    draw();
    return;
  }

  draw();
  animationId = requestAnimationFrame(update);
}

ui.slider.addEventListener("input", (e) => {
  scene.personSpeed = parseFloat(e.target.value);
  ui.speedVal.innerText = scene.personSpeed.toFixed(1);
  if (!isRunning) draw();
});

ui.btnStart.addEventListener("click", () => {
  if (isRunning) {
    isRunning = false;
    cancelAnimationFrame(animationId);
  } else {
    const cliffWidth = 150 * scene.scale;
    if (scene.boatX < cliffWidth + 20 * scene.scale) {
      resetSimulation();
    }
    isRunning = true;
    update();
  }
});

ui.btnReset.addEventListener("click", resetSimulation);
window.addEventListener("resize", resizeCanvas);
setTimeout(resizeCanvas, 50);
resetSimulation();
