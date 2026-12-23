const canvas = document.getElementById("orbitCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const statusText = document.getElementById("statusText");
const meetCountDisplay = document.getElementById("meetCount");

const overlay = document.getElementById("overlay");
const meetPopup = document.getElementById("meetPopup");
const popupMeetNum = document.getElementById("popupMeetNum");
const popupRedOrbits = document.getElementById("popupRedOrbits");
const popupGreenOrbits = document.getElementById("popupGreenOrbits");
const popupOrbitDiff = document.getElementById("popupOrbitDiff");
const popupN = document.getElementById("popupN");
const popupN2 = document.getElementById("popupN2");
const popupConfirm = document.getElementById("popupConfirm");

const centerX = canvas.width / 2;
const centerY = canvas.height / 2;

const r1 = 120; // 内轨半径
const r2 = 240; // 外轨半径
const omega1 = 0.04; // 内轨角速度
const omega2 = omega1 * Math.pow(r1 / r2, 1.5); // 外轨角速度（开普勒第三定律比例）

let angle1 = 0;
let angle2 = 0;
let isRunning = false;
let animationId = null;
let nextTargetN = 1;
let currentMeets = 0;

function calculateOrbits(angleRad) {
  return (angleRad / (2 * Math.PI)).toFixed(2);
}

function showMeetPopup() {
  popupMeetNum.innerText = currentMeets;
  popupRedOrbits.innerText = calculateOrbits(angle1);
  popupGreenOrbits.innerText = calculateOrbits(angle2);
  popupOrbitDiff.innerText = currentMeets;
  popupN.innerText = currentMeets;
  popupN2.innerText = currentMeets;

  overlay.style.display = "block";
  meetPopup.style.display = "block";

  const redDot = document.querySelector(".red-dot");
  const greenDot = document.querySelector(".green-dot");
  if (redDot && greenDot) {
    redDot.classList.add("blink");
    greenDot.classList.add("blink");
    setTimeout(() => {
      redDot.classList.remove("blink");
      greenDot.classList.remove("blink");
    }, 1500);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // 中心天体
  ctx.shadowBlur = 25;
  ctx.shadowColor = "#00a8ff";
  ctx.fillStyle = "#00d2ff";
  ctx.beginPath();
  ctx.arc(centerX, centerY, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 内轨与外轨
  ctx.beginPath();
  ctx.strokeStyle = "rgba(255,71,87,0.5)";
  ctx.lineWidth = 2;
  ctx.arc(centerX, centerY, r1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "rgba(46,213,115,0.5)";
  ctx.lineWidth = 2;
  ctx.arc(centerX, centerY, r2, 0, Math.PI * 2);
  ctx.stroke();

  // 两颗卫星位置
  const x1 = centerX + r1 * Math.cos(angle1);
  const y1 = centerY + r1 * Math.sin(angle1);
  const x2 = centerX + r2 * Math.cos(angle2);
  const y2 = centerY + r2 * Math.sin(angle2);

  // 内轨卫星及扫过弧线
  ctx.fillStyle = "#ff4757";
  ctx.beginPath();
  ctx.arc(x1, y1, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.strokeStyle = "rgba(255,71,87,0.4)";
  ctx.lineWidth = 3;
  ctx.arc(centerX, centerY, r1, 0, angle1);
  ctx.stroke();

  // 外轨卫星及扫过弧线
  ctx.fillStyle = "#2ed573";
  ctx.beginPath();
  ctx.arc(x2, y2, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.strokeStyle = "rgba(46,213,115,0.4)";
  ctx.lineWidth = 3;
  ctx.arc(centerX, centerY, r2, 0, angle2);
  ctx.stroke();

  if (isRunning) {
    angle1 += omega1;
    angle2 += omega2;

    const deltaAngle = angle1 - angle2;
    if (deltaAngle >= nextTargetN * Math.PI * 2 - 0.001) {
      isRunning = false;
      currentMeets = nextTargetN;
      nextTargetN += 1;
      angle1 = angle2 + currentMeets * Math.PI * 2;

      statusText.innerText = `第 ${currentMeets} 次相遇停止`;
      statusText.style.color = "#f1c40f";
      meetCountDisplay.innerText = currentMeets;
      startBtn.disabled = false;

      showMeetPopup();
      renderFinalFrame();
      return;
    }

    animationId = requestAnimationFrame(draw);
  }
}

function renderFinalFrame() {
  draw();
}

startBtn.addEventListener("click", () => {
  if (!isRunning) {
    isRunning = true;
    startBtn.disabled = true;
    statusText.innerText = "正在运行...";
    statusText.style.color = "#00b894";
    draw();
  }
});

resetBtn.addEventListener("click", () => {
  cancelAnimationFrame(animationId);
  isRunning = false;
  angle1 = 0;
  angle2 = 0;
  nextTargetN = 1;
  currentMeets = 0;

  meetCountDisplay.innerText = "0";
  statusText.innerText = "准备就绪";
  statusText.style.color = "#00b894";
  startBtn.disabled = false;
  overlay.style.display = "none";
  meetPopup.style.display = "none";
  draw();
});

popupConfirm.addEventListener("click", () => {
  overlay.style.display = "none";
  meetPopup.style.display = "none";
});

draw();
