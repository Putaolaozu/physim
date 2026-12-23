const g = 9.8;
const PX_M = 100;
let animId = null;
let isRunning = false;
let time = 0;
let simulationStatus = "等待开始";
let objB = { x: 0, v: 0, a: 0, m: 1, w: 0.6, f: 0, x0: 0 };
let objP = { x: 0, v: 0, a: 0, m: 2, w: 3, f2: 0, x0: 0 };
let history = { t: [], v1: [], v2: [] };
const canvas = document.getElementById("vtChart");
const ctx = canvas.getContext("2d");
function drawPreciseRuler() {
  const layer = document.getElementById("ruler-layer");
  layer.innerHTML = "";
  for (let i = 0; i <= 150; i++) {
    const x = i * (PX_M / 10);
    let h = 6,
      color = "#cbd5e1";
    if (i % 10 === 0) {
      h = 18;
      color = "#334155";
      const txt = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text",
      );
      txt.setAttribute("x", x);
      txt.setAttribute("y", 315);
      txt.setAttribute("font-size", "14");
      txt.setAttribute("font-weight", "bold");
      txt.setAttribute("text-anchor", "middle");
      txt.setAttribute("fill", "#334155");
      txt.textContent = i / 10 + "m";
      layer.appendChild(txt);
    } else if (i % 5 === 0) {
      h = 12;
      color = "#64748b";
    }
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x);
    line.setAttribute("y1", 280);
    line.setAttribute("x2", x);
    line.setAttribute("y2", 280 + h);
    line.setAttribute("stroke", color);
    line.setAttribute("stroke-width", i % 10 === 0 ? "2" : "1");
    layer.appendChild(line);
  }
}
function physicsStep(dt) {
  const m1 = parseFloat(document.getElementById("m1").value);
  const m2 = parseFloat(document.getElementById("m2").value);
  const F1 = parseFloat(document.getElementById("f1").value);
  const F2 = parseFloat(document.getElementById("f2").value);
  const mu1 = parseFloat(document.getElementById("mu1").value);
  const mu2 = parseFloat(document.getElementById("mu2").value);
  const f1_max = mu1 * m1 * g;
  const f2_g_max = mu2 * (m1 + m2) * g;
  let F_net_all = F1 + F2;
  let f2_ground = 0;
  if (Math.abs(F_net_all) > 1e-6) {
    if (Math.abs(F_net_all) > f2_g_max)
      f2_ground = -Math.sign(F_net_all) * f2_g_max;
    else f2_ground = -F_net_all;
  }
  let a_all = (F_net_all + f2_ground) / (m1 + m2);
  let f1_req = m1 * a_all - F1;
  if (Math.abs(f1_req) <= f1_max + 1e-6) {
    objB.a = objP.a = a_all;
    objB.f = f1_req;
    objP.f2 = f2_ground;
    simulationStatus = "相对静止";
  } else {
    objB.f = Math.sign(f1_req) * f1_max;
    objB.a = (F1 + objB.f) / m1;
    let Fp_net = F2 - objB.f;
    let f2_g_actual = 0;
    if (Math.abs(Fp_net) > 1e-6) {
      if (Math.abs(Fp_net) > f2_g_max)
        f2_g_actual = -Math.sign(Fp_net) * f2_g_max;
      else f2_g_actual = -Fp_net;
    }
    objP.a = (Fp_net + f2_g_actual) / m2;
    objP.f2 = f2_g_actual;
    simulationStatus = "相对滑动";
  }
  objB.v += objB.a * dt;
  objP.v += objP.a * dt;
  objB.x += objB.v * dt;
  objP.x += objP.v * dt;
  if (objB.x < objP.x || objB.x + objB.w > objP.x + objP.w) {
    isRunning = false;
    simulationStatus = "物块脱落！";
  }
}
function reset() {
  cancelAnimationFrame(animId);
  isRunning = false;
  time = 0;
  document.getElementById("startBtn").innerText = "开始模拟";
  simulationStatus = "等待开始";
  const ps = parseFloat(document.getElementById("plankStart").value);
  const pl = parseFloat(document.getElementById("pLen").value);
  const br = parseFloat(document.getElementById("blockRelX").value);
  objP.x = ps;
  objP.x0 = ps;
  objP.w = pl;
  objP.v = 0;
  objP.a = 0;
  objB.x = ps + br;
  objB.x0 = objB.x;
  objB.v = 0;
  objB.a = 0;
  objB.f = 0;
  objP.f2 = 0;
  history = { t: [], v1: [], v2: [] };
  updateDisplay();
  renderChart();
}
function drawArrow(x, y, val, scale, color, label, marker, offset) {
  if (Math.abs(val) < 0.01) return "";
  const len = val * scale;
  return `<line x1="${x}" y1="${y}" x2="${x + len}" y2="${y}" stroke="${color}" stroke-width="2.5" marker-end="url(#${marker})" />
<text x="${x + len}" y="${y + offset}" fill="${color}" font-size="11" font-weight="bold" text-anchor="middle">${label}</text>`;
}
function updateDisplay() {
  document.getElementById("block").setAttribute("x", objB.x * PX_M);
  document.getElementById("plank").setAttribute("x", objP.x * PX_M);
  document.getElementById("plank").setAttribute("width", objP.w * PX_M);
  let vLayer = "";
  if (document.getElementById("showF").checked) {
    vLayer += drawArrow(
      objB.x * PX_M + 30,
      220,
      parseFloat(document.getElementById("f1").value),
      5,
      "var(--force-color)",
      "F₁",
      "arrF",
      -10,
    );
    vLayer += drawArrow(
      objB.x * PX_M + 30,
      235,
      objB.f,
      8,
      "var(--f-color)",
      "f₁",
      "arrFr",
      15,
    );
    vLayer += drawArrow(
      objP.x * PX_M,
      260,
      parseFloat(document.getElementById("f2").value),
      5,
      "var(--force-color)",
      "F₂",
      "arrF",
      -5,
    );
    vLayer += drawArrow(
      objP.x * PX_M + (objP.w * PX_M) / 2,
      280,
      objP.f2,
      8,
      "#64748b",
      "f₂",
      "arrFr",
      15,
    );
  }
  if (document.getElementById("showV").checked) {
    vLayer += drawArrow(
      objB.x * PX_M + 30,
      180,
      objB.v,
      20,
      "#22c55e",
      `v₁:${objB.v.toFixed(1)}`,
      "arrV",
      -5,
    );
    vLayer += drawArrow(
      objB.x * PX_M + 30,
      160,
      objB.a,
      20,
      "#ef4444",
      `a₁:${objB.a.toFixed(1)}`,
      "arrA",
      -5,
    );
    vLayer += drawArrow(
      objP.x * PX_M + 10,
      340,
      objP.v,
      20,
      "#22c55e",
      `v₂:${objP.v.toFixed(1)}`,
      "arrV",
      15,
    );
  }
  document.getElementById("vector-layer").innerHTML = vLayer;
  let dLayer = "";
  if (document.getElementById("showD").checked) {
    const dxB = objB.x - objB.x0,
      dxP = objP.x - objP.x0;
    dLayer += `<line x1="${objB.x0 * PX_M}" y1="375" x2="${objB.x * PX_M}" y2="375" stroke="var(--block-color)" stroke-width="4" />
<text x="${objB.x * PX_M}" y="390" fill="var(--block-color)" font-size="12">Δx₁:${dxB.toFixed(2)}m</text>
<line x1="${objP.x0 * PX_M}" y1="400" x2="${objP.x * PX_M}" y2="400" stroke="var(--plank-color)" stroke-width="4" />
<text x="${objP.x * PX_M}" y="415" fill="var(--plank-color)" font-size="12">Δx₂:${dxP.toFixed(2)}m</text>`;
  }
  document.getElementById("disp-layer").innerHTML = dLayer;
  let statusColor = simulationStatus === "相对静止" ? "green" : "red";
  document.getElementById("dataBox").innerHTML =
    `时间: ${time.toFixed(2)}s | 相对位移: ${(objB.x - objP.x).toFixed(2)}m<br>
<div style="font-size: 13px; margin-bottom: 5px;"><strong style="color:${statusColor}">当前状态: ${simulationStatus}</strong></div>
物块: v=${objB.v.toFixed(2)}m/s, a=${objB.a.toFixed(2)}m/s²<br>板: v=${objP.v.toFixed(2)}m/s, a=${objP.a.toFixed(2)}m/s²`;
}
function renderChart() {
  const w = (canvas.width = canvas.clientWidth),
    h = (canvas.height = canvas.clientHeight);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(40, 20);
  ctx.lineTo(40, h - 30);
  ctx.lineTo(w - 10, h - 30);
  ctx.stroke();
  if (history.t.length < 2) return;
  const scaleT = (w - 60) / 10,
    scaleV = (h - 60) / 8;
  const drawCurve = (data, color) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.t.forEach((t, i) => {
      const px = 40 + t * scaleT,
        py = h - 30 - data[i] * scaleV;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
  };
  drawCurve(history.v1, "#3b82f6");
  drawCurve(history.v2, "#b45309");
  ctx.fillStyle = "#64748b";
  ctx.font = "12px Segoe UI";
  ctx.fillText("v (m/s)", 5, 15);
  ctx.fillText("t (s)", w - 35, h - 10);
}
function loop() {
  if (!isRunning) return;
  physicsStep(0.016);
  time += 0.016;
  history.t.push(time);
  history.v1.push(objB.v);
  history.v2.push(objP.v);
  updateDisplay();
  renderChart();
  if (time < 100 && simulationStatus !== "物块脱落！")
    animId = requestAnimationFrame(loop);
  else {
    isRunning = false;
    document.getElementById("startBtn").innerText = "开始模拟";
  }
}
window.onload = () => {
  drawPreciseRuler();
  document.querySelectorAll('input[type="range"]').forEach((input) => {
    input.oninput = (e) => {
      let val = parseFloat(e.target.value);
      document.getElementById("v_" + e.target.id).innerText = val.toFixed(
        e.target.id.includes("mu") ? 2 : 1,
      );
      if (isRunning) {
        reset();
      } else {
        const ps = parseFloat(document.getElementById("plankStart").value);
        const pl = parseFloat(document.getElementById("pLen").value);
        const br = parseFloat(document.getElementById("blockRelX").value);
        objP.x = ps;
        objP.x0 = ps;
        objP.w = pl;
        objB.x = ps + br;
        objB.x0 = objB.x;
        updateDisplay();
      }
    };
  });
  reset();
};
document.getElementById("startBtn").onclick = () => {
  isRunning = !isRunning;
  document.getElementById("startBtn").innerText = isRunning ? "暂停" : "继续";
  if (isRunning) loop();
};
document.getElementById("resetBtn").onclick = reset;
window.onresize = renderChart;
