// domain check removed for authorized deployment
const CONFIG = { g: 10, beltLength: 10, wheelRadius: 0.5 };
let state = {
  isRunning: false,
  isFinished: false,
  isOnBelt: false,
  t: 0,
  x0: 0,
  x: 0,
  v: 0,
  a: 0,
  vBelt: 0,
  mu: 0.2,
  beltTravel: 0,
  motionState: "--",
  history: [],
  scratches: [], // { start: number (m, belt frame), end: number (m, belt frame), intensity: number }
  playbackSpeed: 1.0,
  showDisplacementMarkers: true,
  showScratches: true,
  pauseOnCoVelocity: false,
};
const canvas = {
  sim: document.getElementById("simCanvas"),
  chart: document.getElementById("chartCanvas"),
  container: document.getElementById("sim-container"),
};
const ctx = {
  sim: canvas.sim.getContext("2d"),
  chart: canvas.chart.getContext("2d"),
};
const inputs = {
  vBelt: {
    num: document.getElementById("input-v-belt"),
    rng: document.getElementById("range-v-belt"),
  },
  vObj: {
    num: document.getElementById("input-v-obj"),
    rng: document.getElementById("range-v-obj"),
  },
  xObj: {
    num: document.getElementById("input-x-obj"),
    rng: document.getElementById("range-x-obj"),
  },
  mu: {
    num: document.getElementById("input-mu"),
    rng: document.getElementById("range-mu"),
  },
  speed: document.getElementById("range-speed"),
  showMarkers: document.getElementById("show-displacement-markers"),
  showScratches: document.getElementById("show-scratches"),
  pauseOnCoVel: document.getElementById("pause-on-covelocity"),
};
const displays = {
  status: document.getElementById("disp-status"),
  t: document.getElementById("disp-t"),
  v: document.getElementById("disp-v"),
  a: document.getElementById("disp-a"),
  x: document.getElementById("disp-x"),
  speed: document.getElementById("speed-display"),
};
const btns = {
  start: document.getElementById("btn-start"),
  reset: document.getElementById("btn-reset"),
};
let animationFrameId;
let lastTime = 0;

function init() {
  inputs.xObj.num.max = CONFIG.beltLength;
  inputs.xObj.rng.max = CONFIG.beltLength;
  Object.values(inputs).forEach((item) => {
    if (item.num && item.rng) {
      item.num.addEventListener("input", () => {
        item.rng.value = item.num.value;
        updateParams();
      });
      item.rng.addEventListener("input", () => {
        item.num.value = item.rng.value;
        updateParams();
      });
    }
  });
  inputs.speed.addEventListener("input", () => {
    state.playbackSpeed = parseFloat(inputs.speed.value);
    displays.speed.textContent = `${state.playbackSpeed.toFixed(1)}x`;
  });
  inputs.showMarkers.addEventListener("change", () => {
    state.showDisplacementMarkers = inputs.showMarkers.checked;
    if (!state.isRunning) drawAll();
  });
  if (inputs.showScratches) {
    state.showScratches = inputs.showScratches.checked;
    inputs.showScratches.addEventListener("change", () => {
      state.showScratches = inputs.showScratches.checked;
      if (!state.isRunning) drawAll();
    });
  }
  inputs.pauseOnCoVel.addEventListener("change", () => {
    state.pauseOnCoVelocity = inputs.pauseOnCoVel.checked;
  });
  btns.start.addEventListener("click", toggleSim);
  btns.reset.addEventListener("click", resetSim);
  window.addEventListener("resize", handleResize);
  handleResize();
  resetSim();
}

function handleResize() {
  const w = canvas.container.clientWidth;
  canvas.sim.width = w;
  canvas.chart.width = w;
  canvas.sim.height = Math.min(350, w * 0.7);
  canvas.chart.height = 200;
  drawAll();
}

function getScale() {
  const paddingX = canvas.sim.width * 0.1;
  return {
    pxPerMeter: (canvas.sim.width - 2 * paddingX) / CONFIG.beltLength,
    originX: paddingX,
    groundY: canvas.sim.height * 0.5,
  };
}

function recordScratch(prevX, nextX, prevBeltTravel, nextBeltTravel, vRel) {
  if (!state.isOnBelt || state.mu <= 0) return;
  if (Math.abs(vRel) < 0.05) return;

  const prevCoord = prevX - prevBeltTravel;
  const nextCoord = nextX - nextBeltTravel;
  const intensity = Math.min(
    1,
    0.35 + state.mu * 0.6 + Math.min(Math.abs(vRel), 10) * 0.03,
  );
  const last = state.scratches[state.scratches.length - 1];

  if (last && Math.abs(last.end - prevCoord) < 0.08) {
    last.end = nextCoord;
    last.intensity = Math.max(last.intensity, intensity);
  } else {
    state.scratches.push({
      start: prevCoord,
      end: nextCoord,
      intensity,
    });
  }
}

function updatePhysics(dt) {
  if (!state.isRunning) return;
  const wasAccelerating = Math.abs(state.a) > 0.01;
  const vRel = state.v - state.vBelt;
  if (Math.abs(vRel) < 0.05) {
    state.a = 0;
    state.v = state.vBelt;
    state.motionState = "匀速";
  } else {
    state.a = -Math.sign(vRel) * state.mu * CONFIG.g;
    state.motionState = state.v * state.a >= 0 ? "加速" : "减速";
  }

  const prevX = state.x;
  const prevBeltTravel = state.beltTravel;

  state.v += state.a * dt;
  state.x += state.v * dt;
  state.t += dt;
  state.beltTravel += state.vBelt * dt;

  recordScratch(prevX, state.x, prevBeltTravel, state.beltTravel, vRel);

  if (
    state.history.length === 0 ||
    state.t - state.history[state.history.length - 1].t >
      0.05 / state.playbackSpeed
  ) {
    state.history.push({ t: state.t, v: state.v });
  }
  const isNowUniform = Math.abs(state.a) < 0.01;
  if (state.pauseOnCoVelocity && isNowUniform && wasAccelerating) {
    state.isRunning = false;
    cancelAnimationFrame(animationFrameId);
    btns.start.textContent = "继续 (已共速)";
    btns.start.classList.add("paused");
  }
  if (state.x < -0.0001 || state.x >= CONFIG.beltLength) {
    state.isRunning = false;
    state.isFinished = true;
    state.isOnBelt = false;
    btns.start.textContent = "模拟结束";
    btns.start.disabled = true;
    btns.start.classList.remove("paused");
  }
  updateUI();
}

function loop(timestamp) {
  if (state.isRunning) {
    if (!lastTime) lastTime = timestamp;
    const real_dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    updatePhysics(Math.min(real_dt, 0.05) * state.playbackSpeed);
    drawAll();
    animationFrameId = requestAnimationFrame(loop);
  }
}

function drawAll() {
  drawScene();
  drawChart();
}

function drawScratches(c, leftCenter, rightCenter, beltTopY, pxPerM) {
  if (!state.showScratches || state.scratches.length === 0) return;

  const startPx = leftCenter + state.x0 * pxPerM;
  const greenEndPx = leftCenter + state.x * pxPerM;
  const purpleEndPx = startPx + state.beltTravel * pxPerM;

  // 划痕起止点直接对齐绿线右端与紫线右端（不加半宽扩边）
  const segStart = Math.min(greenEndPx, purpleEndPx);
  const segEnd = Math.max(greenEndPx, purpleEndPx);
  if (segEnd - segStart < 0.5) return;

  const last = state.scratches[state.scratches.length - 1];
  const intensity = last ? last.intensity : 0.6;

  c.save();
  c.beginPath();
  c.rect(leftCenter, beltTopY - 2, rightCenter - leftCenter, 16);
  c.clip();

  c.lineCap = "butt"; // 直角端点，便于和竖tick对齐
  c.strokeStyle = `rgba(241, 26, 15, 256)`;

  c.lineWidth = 4 + intensity * 2.5;
  c.beginPath();
  c.moveTo(segStart, beltTopY + 2);
  c.lineTo(segEnd, beltTopY + 2);
  c.stroke();

  c.restore();
}

function drawScene() {
  const c = ctx.sim;
  const w = canvas.sim.width,
    h = canvas.sim.height;
  const scale = getScale();
  const pxPerM = scale.pxPerMeter;
  const radiusPx = 40,
    yCenter = scale.groundY;
  const leftCenter = scale.originX,
    rightCenter = scale.originX + CONFIG.beltLength * pxPerM;
  c.clearRect(0, 0, w, h);
  const rotationAngle = state.beltTravel / CONFIG.wheelRadius;
  drawWheel(c, leftCenter, yCenter, radiusPx, rotationAngle);
  drawWheel(c, rightCenter, yCenter, radiusPx, rotationAngle);
  c.beginPath();
  c.lineWidth = 4;
  c.strokeStyle = "#334155";
  c.moveTo(leftCenter, yCenter - radiusPx);
  c.lineTo(rightCenter, yCenter - radiusPx);
  c.moveTo(leftCenter, yCenter + radiusPx);
  c.lineTo(rightCenter, yCenter + radiusPx);
  c.stroke();
  c.save();
  c.beginPath();
  c.rect(leftCenter, yCenter - radiusPx - 5, rightCenter - leftCenter, 10);
  c.clip();
  c.strokeStyle = "#f1ff52";
  c.lineWidth = 4;
  const dashSpacing = 40;
  const visualOffset = state.beltTravel * pxPerM;
  const startX = leftCenter + (visualOffset % dashSpacing);
  for (let x = startX - dashSpacing; x < rightCenter; x += dashSpacing) {
    if (x >= leftCenter && x <= rightCenter) {
      c.beginPath();
      c.moveTo(x, yCenter - radiusPx - 2);
      c.lineTo(x + 6, yCenter - radiusPx + 2);
      c.stroke();
    }
  }
  c.restore();

  // 绘制滑块留下的传送带划痕（随传送带一起移动）
  drawScratches(c, leftCenter, rightCenter, yCenter - radiusPx, pxPerM);

  c.fillStyle = "#1e293b";
  c.font = "bold 20px Arial";
  c.fillText("A", leftCenter - 10, yCenter - radiusPx - 20);
  c.fillText("B", rightCenter - 10, yCenter - radiusPx - 20);
  if (state.showDisplacementMarkers) {
    const objDisp = state.x - state.x0,
      beltDisp = state.beltTravel;
    const startPx = leftCenter + state.x0 * pxPerM;
    drawDisplacementMarker(
      c,
      yCenter + radiusPx + 30,
      startPx,
      startPx + objDisp * pxPerM,
      "#22c55e",
      `Δx_物: ${objDisp.toFixed(2)}m`,
    );
    drawDisplacementMarker(
      c,
      yCenter + radiusPx + 60,
      startPx,
      startPx + beltDisp * pxPerM,
      "#8b5cf6",
      `Δx_带: ${beltDisp.toFixed(2)}m`,
    );
  }
  let objX_px = leftCenter + state.x * pxPerM,
    objY_px = yCenter - radiusPx - 30;
  c.globalAlpha = state.isOnBelt ? 1.0 : 0.5;
  if (!state.isOnBelt) objY_px -= 20;
  c.fillStyle = "#f59e0b";
  c.strokeStyle = "#b45309";
  c.lineWidth = 3;
  c.fillRect(objX_px - 15, objY_px, 30, 30);
  c.strokeRect(objX_px - 15, objY_px, 30, 30);
  if (state.isOnBelt || state.isRunning) {
    drawArrow(c, objX_px, objY_px + 15, state.v * 15, "#ef4444", "v");
    if (Math.abs(state.a) > 0.01)
      drawArrow(
        c,
        objX_px,
        yCenter - radiusPx + 5,
        Math.sign(state.a) * 40,
        "#3b82f6",
        "f",
      );
  }
  c.globalAlpha = 1.0;
}

function drawDisplacementMarker(c, y, startPx, endPx, color, label) {
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(startPx, y);
  c.lineTo(endPx, y);
  c.stroke();
  c.beginPath();
  c.moveTo(startPx, y - 5);
  c.lineTo(startPx, y + 5);
  c.moveTo(endPx, y - 5);
  c.lineTo(endPx, y + 5);
  c.stroke();
  c.font = "bold 16px Arial";
  c.textAlign = "center";
  c.fillText(label, (startPx + endPx) / 2, y - 8);
  c.restore();
}

function drawWheel(c, x, y, r, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.beginPath();
  c.arc(0, 0, r, 0, Math.PI * 2);
  c.fillStyle = "#cbd5e1";
  c.fill();
  c.strokeStyle = "#334155";
  c.lineWidth = 3;
  c.stroke();
  c.beginPath();
  c.moveTo(-r + 5, 0);
  c.lineTo(r - 5, 0);
  c.moveTo(0, -r + 5);
  c.lineTo(0, r - 5);
  c.lineWidth = 2;
  c.strokeStyle = "#64748b";
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 4, 0, Math.PI * 2);
  c.fillStyle = "#0f172a";
  c.fill();
  c.restore();
}

function drawArrow(c, x, y, len, color, label) {
  if (Math.abs(len) < 2) return;
  c.save();
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 2;
  const endX = x + len;
  const headSize = 6;
  const angle = len > 0 ? 0 : Math.PI;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(endX, y);
  c.stroke();
  c.translate(endX, y);
  c.rotate(angle);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(-headSize, -headSize / 2);
  c.lineTo(-headSize, headSize / 2);
  c.closePath();
  c.fill();
  c.restore();
  if (label) {
    c.fillStyle = color;
    c.font = "12px Arial";
    c.textAlign = "center";
    c.fillText(label, x + len / 2, y - 5);
  }
}

function drawChart() {
  const c = ctx.chart;
  const w = canvas.chart.width;
  const h = canvas.chart.height;
  c.clearRect(0, 0, w, h);
  const p = { t: 20, r: 30, b: 30, l: 40 };
  const plotW = w - p.l - p.r,
    plotH = h - p.t - p.b;
  const maxT = Math.max(5, state.t * 1.1),
    maxV = 12,
    minV = -12;
  const scaleX = plotW / maxT,
    scaleY = plotH / (maxV - minV);
  const mapX = (t) => p.l + t * scaleX,
    mapY = (v) => p.t + plotH - (v - minV) * scaleY;
  c.beginPath();
  c.strokeStyle = "#e2e8f0";
  c.lineWidth = 1;
  const yZero = mapY(0);
  c.moveTo(p.l, yZero);
  c.lineTo(w - p.r, yZero);
  c.stroke();
  c.strokeStyle = "#000";
  c.strokeText("0", p.l - 15, yZero + 4);
  c.beginPath();
  c.moveTo(p.l, p.t);
  c.lineTo(p.l, h - p.b);
  c.stroke();
  c.fillStyle = "#000";
  c.textAlign = "center";
  c.fillText("t/s", w - p.r, yZero + 20);
  c.textAlign = "right";
  c.fillText("v/(m/s)", p.l - 5, p.t + 10);
  if (state.history.length > 1) {
    c.beginPath();
    c.strokeStyle = "#3b82f6";
    c.lineWidth = 2;
    c.lineJoin = "round";
    state.history.forEach((pt, i) => {
      const px = mapX(pt.t),
        py = mapY(pt.v);
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    });
    c.stroke();
    const last = state.history[state.history.length - 1];
    c.beginPath();
    c.fillStyle = "#ef4444";
    c.arc(mapX(last.t), mapY(last.v), 3, 0, Math.PI * 2);
    c.fill();
  }
}

function updateParams() {
  if (state.isRunning || state.isFinished) return;
  state.x = state.x0 = parseFloat(inputs.xObj.num.value);
  state.v = parseFloat(inputs.vObj.num.value);
  state.vBelt = parseFloat(inputs.vBelt.num.value);
  state.mu = parseFloat(inputs.mu.num.value);
  drawAll();
}

function updateUI() {
  displays.status.innerText = `状态: ${state.motionState}`;
  displays.t.innerText = `t: ${state.t.toFixed(2)} s`;
  displays.v.innerHTML = `v<sub>物</sub>: ${state.v.toFixed(2)} m/s`;
  displays.a.innerText = `a: ${state.a.toFixed(2)} m/s²`;
  displays.x.innerHTML = `Δx<sub>物</sub>: ${(state.x - state.x0).toFixed(2)} m`;
}

function toggleSim() {
  if (state.isFinished) return;
  state.isRunning = !state.isRunning;
  if (state.isRunning) {
    if (state.t === 0) {
      state.x0 = parseFloat(inputs.xObj.num.value);
      state.x = state.x0;
      state.v = parseFloat(inputs.vObj.num.value);
      state.vBelt = parseFloat(inputs.vBelt.num.value);
      state.mu = parseFloat(inputs.mu.num.value);
      state.isOnBelt = true;
      state.scratches = [];
      state.history = [{ t: 0, v: state.v }];
      setInputsDisabled(true);
    }
    btns.start.textContent = "暂停";
    btns.start.classList.remove("paused");
    lastTime = 0;
    animationFrameId = requestAnimationFrame(loop);
  } else {
    cancelAnimationFrame(animationFrameId);
    btns.start.textContent = "继续";
    btns.start.classList.add("paused");
  }
}

function resetSim() {
  cancelAnimationFrame(animationFrameId);
  state = {
    ...state,
    isRunning: false,
    isFinished: false,
    isOnBelt: false,
    t: 0,
    a: 0,
    beltTravel: 0,
    motionState: "--",
    history: [],
    scratches: [],
  };
  state.x0 = parseFloat(inputs.xObj.num.value);
  state.x = state.x0;
  state.v = parseFloat(inputs.vObj.num.value);
  state.vBelt = parseFloat(inputs.vBelt.num.value);
  lastTime = 0;
  btns.start.disabled = false;
  btns.start.textContent = "开始";
  btns.start.classList.remove("paused");
  setInputsDisabled(false);
  updateUI();
  drawAll();
}

function setInputsDisabled(val) {
  ["vBelt", "vObj", "xObj", "mu"].forEach((key) => {
    inputs[key].num.disabled = val;
    inputs[key].rng.disabled = val;
  });
}

init();
