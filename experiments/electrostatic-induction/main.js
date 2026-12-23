const eDom = "lab.physicalw.com";
const eDom2 = "www.physicalw.com";

const state = {
  chargeC: 5,
  posX_C: 80,
  isSeparated: false,
  showCharges: false,
  inducedQ: 0,
  frozenQA: 0,
  frozenQB: 0,
};

const svg = document.getElementById("sim-svg");
const groupC = document.getElementById("groupC");
const groupB = document.getElementById("groupB");
const bodyC = document.getElementById("bodyC");
const labelC = document.getElementById("labelC");
const leafA1 = document.getElementById("leafA1");
const leafA2 = document.getElementById("leafA2");
const leafB1 = document.getElementById("leafB1");
const leafB2 = document.getElementById("leafB2");
const chargesAContainer = document.getElementById("chargesA");
const chargesBContainer = document.getElementById("chargesB");

document.getElementById("chargeC").addEventListener("input", (e) => {
  state.chargeC = parseInt(e.target.value);
  document.getElementById("valC").innerText = state.chargeC;
  update();
});

document.getElementById("showCharge").addEventListener("change", (e) => {
  state.showCharges = e.target.checked;
  update();
});

document.getElementById("btnToggle").addEventListener("click", () => {
  state.isSeparated = !state.isSeparated;
  const btn = document.getElementById("btnToggle");
  if (state.isSeparated) {
    btn.innerText = "接触导体 A 和 B";

    state.frozenQA = -state.inducedQ;
    state.frozenQB = state.inducedQ;
  } else {
    btn.innerText = "分开导体 A 和 B";
    state.frozenQA = 0;
    state.frozenQB = 0;
  }
  update();
});

document.getElementById("btnReset").addEventListener("click", () => {
  state.posX_C = 80;
  state.isSeparated = false;
  state.frozenQA = 0;
  state.frozenQB = 0;
  document.getElementById("btnToggle").innerText = "分开导体 A 和 B";
  update();
});

let isDragging = false;
const onStart = () => (isDragging = true);
const onEnd = () => (isDragging = false);
const onMove = (e) => {
  if (!isDragging) return;
  const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
  const rect = svg.getBoundingClientRect();
  const x = (clientX - rect.left) * (800 / rect.width);
  state.posX_C = Math.min(Math.max(x, 50), 260);
  update();
};

groupC.addEventListener("mousedown", onStart);
groupC.addEventListener("touchstart", onStart);
window.addEventListener("mousemove", onMove);
window.addEventListener("touchmove", onMove);
window.addEventListener("mouseup", onEnd);
window.addEventListener("touchend", onEnd);

function update() {
  groupC.setAttribute("transform", `translate(${state.posX_C - 150}, 0)`);
  if (state.chargeC > 0) {
    bodyC.setAttribute("fill", "url(#gradRed)");
    labelC.textContent = "+";
  } else if (state.chargeC < 0) {
    bodyC.setAttribute("fill", "url(#gradBlack)");
    labelC.textContent = "-";
  } else {
    bodyC.setAttribute("fill", "#eee");
    labelC.textContent = "";
  }

  const offsetB = state.isSeparated ? 120 : 0;
  groupB.setAttribute("transform", `translate(${offsetB}, 0)`);

  const dist = 300 - state.posX_C;

  let strength = (state.chargeC * 7000) / (dist * dist);

  if (dist > 180) strength *= 0.1;
  if (dist > 220) strength = 0;

  state.inducedQ = Math.max(Math.min(strength, 10), -10);

  let qA = state.isSeparated ? state.frozenQA : -state.inducedQ;
  let qB = state.isSeparated ? state.frozenQB : state.inducedQ;

  const angleA = Math.abs(qA) * 4.2;
  const angleB = Math.abs(qB) * 4.2;
  leafA1.setAttribute("transform", `rotate(${angleA})`);
  leafA2.setAttribute("transform", `rotate(${-angleA})`);
  leafB1.setAttribute("transform", `rotate(${angleB})`);
  leafB2.setAttribute("transform", `rotate(${-angleB})`);

  drawParticles(chargesAContainer, qA, 305, 205, 90, 50, true);
  drawParticles(chargesBContainer, qB, 405, 205, 90, 50, false);
}

function drawParticles(container, amount, x, y, w, h, isNearEnd) {
  container.innerHTML = "";
  if (!state.showCharges || Math.abs(amount) < 0.2) return;

  const count = Math.min(Math.floor(Math.abs(amount) * 3), 25);
  const color = amount > 0 ? "#ff0000" : "#000000";

  for (let i = 0; i < count; i++) {
    let px;
    const bias = Math.pow(Math.random(), 1.5);
    if (isNearEnd) {
      px = x + bias * w * 0.6;
    } else {
      px = x + w - bias * w * 0.6;
    }
    const py = y + 5 + Math.random() * (h - 10);

    const dot = document.createElementNS(
      "http://www.w3.org/2000/svg",
      "circle",
    );
    dot.setAttribute("cx", px);
    dot.setAttribute("cy", py);
    dot.setAttribute("r", 3.5);
    dot.setAttribute("fill", color);
    dot.setAttribute("opacity", "0.8");
    container.appendChild(dot);
  }
}

update();
