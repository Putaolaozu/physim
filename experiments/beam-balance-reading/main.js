// domain check removed for authorized deployment
let mode = 0.1;
let targetMass = 0;
let riderMass = 0;
let weightsOnPan = [];
let nutLPos = -15;
let nutRPos = 10;
let randomOffset = (Math.random() - 0.5) * 5;
const RIDER_MIN = 85;
const RIDER_MAX = 500;
window.onload = () => {
  initScale();
  initDrag();
  updatePhysics();
};
function initScale() {
  mode = parseFloat(
    document.querySelector('input[name="scale"]:checked').value,
  );
  const g = document.getElementById("ruler-ticks");
  g.innerHTML = "";
  const steps = mode === 0.1 ? 50 : 25;
  for (let i = 0; i <= steps; i++) {
    const x = RIDER_MIN + (i * (RIDER_MAX - RIDER_MIN)) / steps;
    const isMajor = i % (mode === 0.1 ? 10 : 5) === 0;
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x);
    line.setAttribute("y1", 185);
    line.setAttribute("x2", x);
    line.setAttribute("y2", isMajor ? 203 : 194);
    line.setAttribute("stroke", "#333");
    g.appendChild(line);
  }
  riderMass = 0;
  document.getElementById("rider").setAttribute("x", RIDER_MIN);
  updatePhysics();
}
function updatePhysics() {
  const totalLeft = targetMass + randomOffset - nutLPos * 0.1;
  const totalRight =
    weightsOnPan.reduce((a, b) => a + b, 0) + riderMass + nutRPos * 0.1;
  const diff = totalRight - totalLeft;
  let angle = diff * 2.0;
  angle = Math.max(-12, Math.min(12, angle));
  document
    .getElementById("beam-group")
    .setAttribute("transform", `rotate(${angle}, 300, 200)`);
  document
    .getElementById("left-pan-sys")
    .setAttribute("transform", `rotate(${-angle}, 100, 200)`);
  document
    .getElementById("right-pan-sys")
    .setAttribute("transform", `rotate(${-angle}, 500, 200)`);
  document.getElementById("nut-l-svg").setAttribute("x", 40 + nutLPos);
  document.getElementById("nut-r-svg").setAttribute("x", 530 + nutRPos);
}
function moveNut(side, dir) {
  if (side === "L") nutLPos += dir;
  else nutRPos += dir;
  updatePhysics();
}
function tryGenerateProblem() {
  const totalWeights = weightsOnPan.reduce((a, b) => a + b, 0);
  const diff = Math.abs(randomOffset + nutLPos * 0.1 - nutRPos * 0.1);
  if (riderMass > 0.001) return alert("规范警告：出题前请将游码归零！");
  if (totalWeights > 0) return alert("规范警告：出题前请清空托盘！");
  if (diff > 0.05) return alert("规范警告：天平未调平衡，请调节左右螺母！");
  targetMass = (Math.random() * 150 + 5).toFixed(2) * 1;
  document.getElementById("left-items").innerHTML =
    `<rect x="70" y="100" width="60" height="40" fill="#3498db" rx="5"/><text x="100" y="120" font-size="12" text-anchor="middle" fill="#FFFFFF">物体</text>`;
  document.getElementById("feedback").style.display = "none";
  updatePhysics();
  alert("出题成功！物体已放入左盘，请开始测量。");
}
function autoZero() {
  targetMass = 0;
  weightsOnPan = [];
  riderMass = 0;
  document.getElementById("rider").setAttribute("x", RIDER_MIN);
  document.getElementById("left-items").innerHTML = "";
  document.getElementById("right-items").innerHTML = "";
  nutLPos = 0;
  nutRPos = randomOffset * 10;
  updatePhysics();
}
function addWeight(val) {
  weightsOnPan.push(val);
  renderWeights();
  updatePhysics();
}
function renderWeights() {
  const container = document.getElementById("right-items");
  container.innerHTML = "";
  weightsOnPan.forEach((w, i) => {
    const size = 15 + Math.sqrt(w) * 4;
    const x = 450 + (i % 3) * 25;
    const y = 140 - Math.floor(i / 3) * 20 - size;
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.innerHTML = `<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#6C6C6C" stroke="#000000" cursor="pointer"/>
<rect x="${x + size / 2 - size / 10}" y="${y - size / 5}" width="${size / 5}" height="${size / 5}" fill="#6C6C6C" stroke="#000000" cursor="pointer"/>
<rect x="${x + size / 2 - (size * 2) / 10}" y="${y - size / 5 - size / 10}" width="${(size * 2) / 5}" height="${size / 10}" fill="#6C6C6C" stroke="#000000" cursor="pointer"/>
<text x="${x + size / 2}" y="${y + size / 2 + 4}" font-size="12" text-anchor="middle" fill="#FFFFFF">${w}g</text>`;
    g.onclick = () => {
      weightsOnPan.splice(i, 1);
      renderWeights();
      updatePhysics();
    };
    container.appendChild(g);
  });
}
function initDrag() {
  const rider = document.getElementById("rider");
  let dragging = false;
  const move = (e) => {
    if (!dragging) return;
    const pt = document.getElementById("svg").createSVGPoint();
    pt.x = e.touches ? e.touches[0].clientX : e.clientX;
    const p = pt.matrixTransform(
      document.getElementById("svg").getScreenCTM().inverse(),
    );
    let nx = p.x - 7;
    nx = Math.max(RIDER_MIN, Math.min(RIDER_MAX, nx));
    rider.setAttribute("x", nx);
    const ratio = (nx - RIDER_MIN) / (RIDER_MAX - RIDER_MIN);
    let rawMass = ratio * 5;
    if (mode === 0.2) {
      riderMass = Math.round(rawMass / 0.2) * 0.2;
    } else {
      riderMass = Math.round(rawMass * 100) / 100;
    }
    updatePhysics();
  };
  rider.onmousedown = () => (dragging = true);
  rider.ontouchstart = () => (dragging = true);
  window.onmousemove = move;
  window.ontouchmove = move;
  window.onmouseup = () => (dragging = false);
  window.ontouchend = () => (dragging = false);
}
function submitAnswer() {
  const val = parseFloat(document.getElementById("ans").value);
  const fb = document.getElementById("feedback");
  fb.style.display = "block";
  if (targetMass === 0) {
    fb.innerHTML = "请先出题！";
    return;
  }
  const totalW = weightsOnPan.reduce((a, b) => a + b, 0);
  const realReading = totalW + riderMass;
  const diff = Math.abs(
    realReading - (targetMass + randomOffset + nutLPos * 0.1 - nutRPos * 0.1),
  );
  if (Math.abs(diff) > 0.5) {
    fb.className = "msg active-problem";
    fb.innerHTML = "❌ <b>天平尚未平衡！</b> 请继续调节游码或砝码。";
    return;
  }
  const inputStr = document.getElementById("ans").value;
  if (mode === 0.1) {
    const decimalPlaces = inputStr.includes(".")
      ? inputStr.split(".")[1].length
      : 0;
    if (decimalPlaces !== 2) {
      fb.className = "msg active-problem";
      fb.innerHTML =
        "⚠️ <b>读数规范错误：</b> 分度值为0.1g的天平需要估读到0.01g（必须保留2位小数）。";
      return;
    } else {
      if (Math.abs(val - realReading) < 0.02) {
        fb.className = "msg";
        fb.style.background = "#d4edda";
        fb.innerHTML = `✅ <b>完全正确！</b><br>参考读数：砝码 ${totalW}g + 游码 ${riderMass.toFixed(2)}g = ${realReading.toFixed(2)}g。`;
      } else {
        fb.className = "msg active-problem";
        fb.innerHTML = `❌ <b>读数结果错误。</b><br>当前正确读数为：${realReading.toFixed(2)}g。<br>计算方法：砝码总质量${totalW}g + 游码左侧示数${riderMass.toFixed(1)}g。`;
      }
    }
  } else {
    if (Math.abs(val - realReading) < 0.01) {
      fb.className = "msg";
      fb.style.background = "#d4edda";
      fb.innerHTML = `✅ <b>完全正确！</b><br>参考读数：砝码 ${totalW}g + 游码 ${riderMass.toFixed(1)}g = ${realReading.toFixed(1)}g。`;
    } else {
      fb.className = "msg active-problem";
      fb.innerHTML = `❌ <b>读数结果错误。</b><br>当前正确读数为：${realReading.toFixed(1)}g。<br>计算方法：砝码总质量${totalW}g + 游码左侧示数${riderMass.toFixed(1)}g。`;
    }
  }
}
