// domain check removed for authorized deployment
const meterSvg = document.getElementById("meter-svg");
const scalesG = document.getElementById("scales");
const pointer = document.getElementById("pointer");
const rangeSelect = document.getElementById("range-select");
const startBtn = document.getElementById("start-btn");
const submitBtn = document.getElementById("submit-btn");
const userAnswerInput = document.getElementById("user-answer");
const feedback = document.getElementById("feedback");
const meterTypeLabel = document.getElementById("meter-type-label");
const zoomRange = document.getElementById("zoom-range");
const meterContainer = document.getElementById("meter-container");
let currentConfig = {
  type: "A",
  max: 0.6,
  precision: 0.02,
  targetValue: 0,
};
function init() {
  drawScales();
  updateZoom();
}
function drawScales() {
  scalesG.innerHTML = "";
  const rangeVal = rangeSelect.value;
  const [type, maxStr] = rangeVal.split("-");
  const max = parseFloat(maxStr);
  meterTypeLabel.textContent = type;
  const centerX = 200;
  const centerY = 260;
  const radius = 200;
  const startAngle = -60;
  const endAngle = 60;
  const totalTicks = 30;
  for (let i = 0; i <= totalTicks; i++) {
    const angle = startAngle + (i / totalTicks) * (endAngle - startAngle);
    const rad = ((angle - 90) * Math.PI) / 180;
    let tickLen = 10;
    let strokeW = 1;
    if (i % 10 === 0) {
      tickLen = 20;
      strokeW = 2;
      const labelVal = (i / totalTicks) * max;
      const tx = centerX + (radius - 35) * Math.cos(rad);
      const ty = centerY + (radius - 35) * Math.sin(rad);
      const text = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text",
      );
      text.setAttribute("x", tx);
      text.setAttribute("y", ty);
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("font-size", "14");
      text.setAttribute("fill", "#000");
      text.textContent = labelVal.toLocaleString();
      scalesG.appendChild(text);
    } else if (i % 5 === 0) {
      tickLen = 15;
      strokeW = 1.5;
    }
    const x1 = centerX + radius * Math.cos(rad);
    const y1 = centerY + radius * Math.sin(rad);
    const x2 = centerX + (radius - tickLen) * Math.cos(rad);
    const y2 = centerY + (radius - tickLen) * Math.sin(rad);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1);
    line.setAttribute("y1", y1);
    line.setAttribute("x2", x2);
    line.setAttribute("y2", y2);
    line.setAttribute("stroke", "#000");
    line.setAttribute("stroke-width", strokeW);
    scalesG.appendChild(line);
  }
}
function generateTask() {
  const rangeVal = rangeSelect.value;
  const [type, maxStr] = rangeVal.split("-");
  const max = parseFloat(maxStr);
  let rawVal = Math.random() * max;
  currentConfig = {
    type: type,
    max: max,
    targetValue: rawVal,
  };
  const angle = -60 + (rawVal / max) * 120;
  pointer.setAttribute("transform", `rotate(${angle}, 200, 260)`);
  feedback.style.display = "none";
  userAnswerInput.value = "";
  updateRuleDesc(type, max);
}
function updateRuleDesc(type, max) {
  let desc = "";
  if (max === 0.6) desc = "0.6A量程：最小分度0.02A，读到0.01位（半格估读）。";
  else if (max === 3)
    desc = "3A量程：最小分度0.1A，读到0.01位（十分之一估读）。";
  else if (max === 3)
    desc = "3V量程：最小分度0.1V，读到0.01位（十分之一估读）。";
  else if (max === 15)
    desc = "15V量程：最小分度0.5V，读到0.1位（五分之一估读）。";
  document.getElementById("rule-desc").textContent = "※ 提示：" + desc;
}
function calculateCorrectAnswer(val, max) {
  let result = "";
  if (max === 3) {
    result = val.toFixed(2);
  } else if (max === 0.6) {
    result = (Math.round(val * 100) / 100).toFixed(2);
  } else if (max === 15) {
    result = (Math.round(val * 10) / 10).toFixed(1);
  }
  return result;
}
function checkAnswer() {
  if (userAnswerInput.value === "") return;
  const userVal = parseFloat(userAnswerInput.value);
  const correctStr = calculateCorrectAnswer(
    currentConfig.targetValue,
    currentConfig.max,
  );
  const correctVal = parseFloat(correctStr);
  feedback.style.display = "block";
  const userFixed = userAnswerInput.value;
  const decimalPlaces = (userFixed.split(".")[1] || "").length;
  const expectedPlaces = (correctStr.split(".")[1] || "").length;
  if (userFixed == correctStr) {
    feedback.className = "correct";
    feedback.innerHTML = `<strong>完全正确！</strong><br>读数为 ${correctStr} ${currentConfig.type}。`;
  } else if (
    Math.abs(userVal - correctVal) <= 0.02001 &&
    decimalPlaces === expectedPlaces
  ) {
    feedback.className = "correct";
    feedback.innerHTML = `<strong>基本正确！</strong><br>你的读数 ${userVal} 在允许的误差范围内。正确参考值为 ${correctStr} ${currentConfig.type}。`;
  } else {
    feedback.className = "wrong";
    let reason = "";
    if (decimalPlaces !== expectedPlaces) {
      reason = `注意有效数字位数！该量程应保留 ${expectedPlaces} 位小数。`;
    } else {
      reason = `读数偏差过大，请重新观察。`;
    }
    feedback.innerHTML = `<strong>回答错误。</strong><br>标准参考读数：${correctStr} ${currentConfig.type}<br>${reason}`;
  }
}
function updateZoom() {
  const scale = zoomRange.value;
  meterContainer.style.transform = `scale(${scale})`;
}
rangeSelect.addEventListener("change", () => {
  drawScales();
  generateTask();
});
startBtn.addEventListener("click", generateTask);
submitBtn.addEventListener("click", checkAnswer);
zoomRange.addEventListener("input", updateZoom);
userAnswerInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") checkAnswer();
});
window.onload = () => {
  init();
  generateTask();
};
