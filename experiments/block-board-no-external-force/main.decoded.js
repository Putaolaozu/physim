const g = 10;
const scale = 40;
const dt = 0.01;
let state = {
  running: false,
  t: 0,
  m: { x: 1, x0: 1, v: 6, a: 0, mass: 1 },
  M: { x: 3, x0: 0, v: 0, a: 0, mass: 2, L: 5 },
  mu1: 0.4,
  mu2: 0.0,
  history: [],
};
const svgM = document.getElementById("svg-M");
const svgm = document.getElementById("svg-m");
const vecLayer = document.getElementById("vector-layer");
const vtCanvas = document.getElementById("vtCanvas");
const vtCtx = vtCanvas.getContext("2d");
function init() {
  document.getElementById("cfg-mu1").oninput = (e) => {
    state.mu1 = parseFloat(e.target.value);
    document.getElementById("val-mu1").innerText = e.target.value;
  };
  document.getElementById("cfg-mu2").oninput = (e) => {
    state.mu2 = parseFloat(e.target.value);
    document.getElementById("val-mu2").innerText = e.target.value;
  };
  document.getElementById("run-btn").onclick = () => {
    state.running = !state.running;
    document.getElementById("run-btn").innerText = state.running
      ? "暂停"
      : "继续";
    if (state.running) requestAnimationFrame(physicsLoop);
  };
  document.getElementById("reset-btn").onclick = reset;
  window.addEventListener("resize", resizeLayout);
  drawRuler();
  reset();
}
function reset() {
  state.running = false;
  state.t = 0;
  state.history = [];
  state.m.mass = parseFloat(document.getElementById("cfg-m").value);
  state.m.v = parseFloat(document.getElementById("cfg-vm").value);
  state.m.x = state.m.x0 = parseFloat(document.getElementById("cfg-xm").value);
  state.M.mass = parseFloat(document.getElementById("cfg-M").value);
  state.M.v = parseFloat(document.getElementById("cfg-vM").value);
  state.M.x = state.M.x0 = parseFloat(document.getElementById("cfg-xM").value);
  state.M.L = parseFloat(document.getElementById("cfg-L").value);
  document.getElementById("run-btn").innerText = "开始模拟";
  resizeLayout();
  updateView(0, 0);
}
function physicsLoop() {
  if (!state.running) return;
  let { m, M, mu1, mu2 } = state;
  const f1_max = mu1 * m.mass * g;
  const f2_max = mu2 * (m.mass + M.mass) * g;
  let f1, f2;
  let relV = m.v - M.v;
  if (Math.abs(relV) > 0.02) {
    f1 = -Math.sign(relV) * f1_max;
  } else {
    let a_sys_try = Math.abs(M.v) < 0.02 ? 0 : -Math.sign(M.v) * mu2 * g;
    let f1_static_req = m.mass * a_sys_try;
    if (Math.abs(f1_static_req) <= f1_max) {
      f1 = f1_static_req;
      m.v = M.v;
    } else {
      f1 = -Math.sign(relV || 1) * f1_max;
    }
  }
  if (Math.abs(M.v) > 0.02) {
    f2 = -Math.sign(M.v) * f2_max;
  } else {
    let external_on_M = -f1;
    if (Math.abs(external_on_M) <= f2_max) {
      f2 = -external_on_M;
      M.v = 0;
    } else {
      f2 = -Math.sign(external_on_M) * f2_max;
    }
  }
  m.a = f1 / m.mass;
  M.a = (-f1 + f2) / M.mass;
  m.v += m.a * dt;
  M.v += M.a * dt;
  m.x += m.v * dt;
  M.x += M.v * dt;
  state.t += dt;
  if (m.x < M.x - 0.02 || m.x > M.x + M.L + 0.02) {
    state.running = false;
    alert("物块已脱离木板！");
  }
  state.history.push({ t: state.t, vm: m.v, vM: M.v });
  updateView(f1, f2);
  drawGraph();
  requestAnimationFrame(physicsLoop);
}
function updateView(f1, f2) {
  svgM.setAttribute("x", state.M.x * scale);
  svgM.setAttribute("width", state.M.L * scale);
  svgm.setAttribute("x", state.m.x * scale);
  let p_total = state.m.mass * state.m.v + state.M.mass * state.M.v;
  document.getElementById("info").innerHTML = `
时间 T: ${state.t.toFixed(2)}s|g:${Math.abs(g).toFixed(1)}m/s²|μ₁:${Math.abs(state.mu1).toFixed(1)}|μ₂:${Math.abs(state.mu2).toFixed(1)}<br>
物块 v: ${state.m.v.toFixed(2)} m/s|f₁:${Math.abs(f1).toFixed(1)}N|a:${Math.abs(state.m.a).toFixed(1)}m/s²<br>
木板 V: ${state.M.v.toFixed(2)} m/s|f₁':${(Math.abs(f1) * -1).toFixed(1)}N|f₂:${Math.abs(f2).toFixed(1)}N|a:${Math.abs(state.M.a).toFixed(1)}m/s²<br>
总动量 P: ${p_total.toFixed(2)} kg·m/s<br>
系统合外力 F外: ${Math.abs(f2 + (Math.abs(state.M.v) < 0.02 ? f1 + f2 : 0)).toFixed(1)} N
`;
  vecLayer.innerHTML = "";
  if (document.getElementById("show-vec").checked) {
    drawArrow(
      state.m.x * scale + 15,
      140,
      state.m.v * 8,
      "#2563eb",
      `v_m:${Math.abs(state.m.v).toFixed(1)}m/s`,
      "arrow-v",
    );
    drawArrow(
      state.M.x * scale + 10,
      172,
      state.M.v * 8,
      "#1e40af",
      `v_M:${Math.abs(state.M.v).toFixed(1)}m/s`,
      "arrow-v",
    );
    drawArrow(
      state.m.x * scale + 15,
      157,
      f1 * 4,
      "#ef4444",
      `f1:${Math.abs(f1).toFixed(1)}N`,
      "arrow-f",
    );
    drawArrow(
      state.m.x * scale + 15,
      172,
      -f1 * 4,
      "#ef4444",
      `f1:${Math.abs(f1).toFixed(1)}N`,
      "arrow-f",
    );
    drawArrow(
      state.M.x * scale + (state.M.L * scale) / 2,
      180,
      f2 * 4,
      "#7c3aed",
      `f2:${Math.abs(f2).toFixed(1)}N`,
      "arrow-f",
    );
  }
  if (document.getElementById("show-s").checked) {
    let sm = state.m.x - state.m.x0;
    let sM = state.M.x - state.M.x0;
    drawDim(
      state.m.x0 * scale,
      state.m.x * scale,
      215,
      "#f97316",
      "s_m:" + sm.toFixed(2) + "m",
    );
    drawDim(
      state.M.x0 * scale,
      state.M.x * scale,
      240,
      "#64748b",
      "s_M:" + sM.toFixed(2) + "m",
    );
  }
}
function drawArrow(x, y, len, color, txt, markerId) {
  if (Math.abs(len) < 1) return;
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", x);
  line.setAttribute("y1", y);
  line.setAttribute("x2", x + len);
  line.setAttribute("y2", y);
  line.setAttribute("stroke", color);
  line.setAttribute("stroke-width", "2");
  line.setAttribute("marker-end", `url(#${markerId})`);
  vecLayer.appendChild(line);
  if (txt) {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", x + len);
    t.setAttribute("y", y - 5);
    t.setAttribute("font-size", "10");
    t.setAttribute("fill", color);
    t.textContent = txt;
    vecLayer.appendChild(t);
  }
}
function drawDim(x1, x2, y, color, label) {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const path = `M ${x1} ${y} L ${x2} ${y} M ${x1} ${y - 4} L ${x1} ${y + 4} M ${x2} ${y - 4} L ${x2} ${y + 4}`;
  g.innerHTML = `<path d="${path}" stroke="${color}" stroke-width="1.5" />
<text x="${Math.min(x1, x2)}" y="${y - 6}" font-size="10" fill="${color}" font-weight="bold">${label}</text>`;
  vecLayer.appendChild(g);
}
function drawRuler() {
  const layer = document.getElementById("ruler-layer");
  layer.innerHTML = "";
  for (let i = 0; i <= 20; i++) {
    const x = i * scale;
    layer.innerHTML += `<line x1="${x}" y1="180" x2="${x}" y2="188" stroke="#cbd5e1"/><text x="${x - 4}" y="198" font-size="9" fill="#94a3b8">${i}m</text>`;
  }
}
function resizeLayout() {
  vtCanvas.width = vtCanvas.parentElement.clientWidth;
  vtCanvas.height = vtCanvas.parentElement.clientHeight - 25;
  drawGraph();
}
function drawGraph() {
  const w = vtCanvas.width,
    h = vtCanvas.height;
  vtCtx.clearRect(0, 0, w, h);
  const pad = 35,
    zeroY = h / 2;
  vtCtx.strokeStyle = "#94a3b8";
  vtCtx.lineWidth = 1;
  vtCtx.beginPath();
  vtCtx.moveTo(pad, 10);
  vtCtx.lineTo(pad, h - 10);
  vtCtx.moveTo(pad, zeroY);
  vtCtx.lineTo(w - 10, zeroY);
  vtCtx.stroke();
  vtCtx.fillStyle = "#64748b";
  vtCtx.fillText("v(m/s)", 5, 15);
  vtCtx.fillText("t(s)", w - 25, zeroY + 15);
  if (state.history.length < 1) return;
  const maxT = Math.max(5, state.t);
  const sT = (w - pad - 20) / maxT;
  const sV = (h - 40) / 24;
  vtCtx.lineWidth = 2;
  vtCtx.strokeStyle = "#f97316";
  vtCtx.beginPath();
  state.history.forEach((p, i) => {
    const x = pad + p.t * sT,
      y = zeroY - p.vm * sV;
    if (i === 0) vtCtx.moveTo(x, y);
    else vtCtx.lineTo(x, y);
  });
  vtCtx.stroke();
  vtCtx.strokeStyle = "#64748b";
  vtCtx.beginPath();
  state.history.forEach((p, i) => {
    const x = pad + p.t * sT,
      y = zeroY - p.vM * sV;
    if (i === 0) vtCtx.moveTo(x, y);
    else vtCtx.lineTo(x, y);
  });
  vtCtx.stroke();
}
init();
