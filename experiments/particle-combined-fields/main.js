const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
let width, height;
let isRunning = false;
let fields = [];
let selectedField = null;
let dragTarget = null;
let dragOffset = { x: 0, y: 0 };
const SNAP_SIZE = 50;

// 视图变换状态：x, y 为平移偏移量，scale 为缩放比例
let view = { x: 0, y: 0, scale: 1 };
let isPanning = false;
let panStart = { x: 0, y: 0 };

let particle = {
  x: 100,
  y: 300,
  vx: 0,
  vy: 0,
  startX: 100,
  startY: 300,
  history: [],
  forces: {
    e: { x: 0, y: 0 },
    b: { x: 0, y: 0 },
    g: { x: 0, y: 0 },
    net: { x: 0, y: 0 },
  },
};

function screenToWorld(sx, sy) {
  return {
    x: (sx - view.x) / view.scale,
    y: (sy - view.y) / view.scale,
  };
}

class Field {
  constructor(type, shape, x, y) {
    this.type = type;
    this.shape = shape;
    this.x = x;
    this.y = y;
    this.w = 150;
    this.h = 150;
    this.r = 100;
    this.val = type === "E" ? 0.8 : 0.05;
    this.angle = 0;
    this.bDirection = 1;
  }
  isInside(px, py) {
    if (this.shape === "rect")
      return (
        px >= this.x &&
        px <= this.x + this.w &&
        py >= this.y &&
        py <= this.y + this.h
      );
    if (this.shape === "circle")
      return Math.hypot(px - this.x, py - this.y) <= this.r;
    if (this.shape === "tri") {
      const x1 = this.x,
        y1 = this.y,
        x2 = this.x + this.w,
        y2 = this.y,
        x3 = this.x,
        y3 = this.y + this.h;
      const area =
        0.5 * Math.abs(x1 * (y2 - y3) + x2 * (y3 - y1) + x3 * (y1 - y2));
      const a1 =
        0.5 * Math.abs(px * (y2 - y3) + x2 * (y3 - py) + x3 * (py - y2));
      const a2 =
        0.5 * Math.abs(x1 * (py - y3) + px * (y3 - y1) + x3 * (y1 - py));
      const a3 =
        0.5 * Math.abs(x1 * (y2 - py) + x2 * (py - y1) + px * (y1 - y2));
      return Math.abs(area - (a1 + a2 + a3)) < 0.01;
    }
    return false;
  }
  draw() {
    ctx.save();
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle =
      this.type === "E" ? "rgba(231, 76, 60, 0.8)" : "rgba(52, 152, 219, 0.8)";
    ctx.fillStyle =
      this.type === "E"
        ? "rgba(231, 76, 60, 0.03)"
        : "rgba(52, 152, 219, 0.03)";
    if (this.shape === "rect") {
      ctx.strokeRect(this.x, this.y, this.w, this.h);
      ctx.fillRect(this.x, this.y, this.w, this.h);
    } else if (this.shape === "circle") {
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();
    } else {
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + this.w, this.y);
      ctx.lineTo(this.x, this.y + this.h);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
    }
    this.drawLines();
    ctx.setLineDash([]);
    ctx.fillStyle = ctx.strokeStyle;
    let hx =
      this.shape === "circle" ? this.x + this.r * 0.707 : this.x + this.w;
    let hy =
      this.shape === "circle"
        ? this.y + this.r * 0.707
        : this.shape === "tri"
          ? this.y
          : this.y + this.h;
    ctx.beginPath();
    ctx.arc(hx, hy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  drawLines() {
    ctx.save();
    ctx.beginPath();
    if (this.shape === "rect") ctx.rect(this.x, this.y, this.w, this.h);
    else if (this.shape === "circle")
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    else {
      ctx.moveTo(this.x, this.y);
      ctx.lineTo(this.x + this.w, this.y);
      ctx.lineTo(this.x, this.y + this.h);
      ctx.closePath();
    }
    ctx.clip();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.25;
    const step = 40;
    for (let i = this.x - 400; i < this.x + 800; i += step) {
      for (let j = this.y - 400; j < this.y + 800; j += step) {
        if (!this.isInside(i, j)) continue;
        if (this.type === "E") {
          const rad = (this.angle * Math.PI) / 180;
          drawArrow(
            ctx,
            i,
            j,
            i + Math.cos(rad) * 15,
            j + Math.sin(rad) * 15,
            ctx.strokeStyle,
            1,
          );
        } else {
          if (this.bDirection > 0) {
            ctx.beginPath();
            ctx.moveTo(i - 4, j - 4);
            ctx.lineTo(i + 4, j + 4);
            ctx.moveTo(i + 4, j - 4);
            ctx.lineTo(i - 4, j + 4);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(i, j, 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(i, j, 1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
    ctx.restore();
    ctx.fillStyle = this.type === "E" ? "#c0392b" : "#2980b9";
    ctx.font = "bold 11px Arial";
    ctx.fillText(
      `${this.type}=${Math.abs(this.val).toFixed(2)}`,
      this.x + 5,
      this.y + 15,
    );
  }
}

function drawArrow(c, x1, y1, x2, y2, color, width, label = "") {
  const headlen = 8;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  c.beginPath();
  c.strokeStyle = color;
  c.lineWidth = width;
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.beginPath();
  c.fillStyle = color;
  c.moveTo(x2, y2);
  c.lineTo(
    x2 - headlen * Math.cos(angle - Math.PI / 6),
    y2 - headlen * Math.sin(angle - Math.PI / 6),
  );
  c.lineTo(
    x2 - headlen * Math.cos(angle + Math.PI / 6),
    y2 - headlen * Math.sin(angle + Math.PI / 6),
  );
  c.fill();
  if (label) {
    c.font = "bold 12px Arial";
    c.fillText(label, x2 + 8, y2 + 5);
  }
}

function init() {
  resize();
  window.addEventListener("resize", resize);
  canvas.addEventListener("mousedown", onMouseDown);
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("mouseup", onMouseUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  addField("E", "rect", 200, 100);
  resetSim();
  requestAnimationFrame(updateLoop);
}

function resize() {
  width = canvas.width = canvas.offsetWidth;
  height = canvas.height = canvas.offsetHeight;
}

function addField(type, shape, x = 150, y = 150) {
  const f = new Field(type, shape, x, y);
  fields.push(f);
  selectField(f);
}

function selectField(f) {
  selectedField = f;
  const zone = document.getElementById("editor-zone");
  if (!f) {
    zone.innerHTML = "";
    return;
  }
  zone.innerHTML = `
    <div class="group" style="border-left: 4px solid ${f.type === "E" ? "#e74c3c" : "#3498db"}">
      <div class="group-title">编辑属性: ${f.type === "E" ? "电场" : "磁场"} (${f.shape})</div>
      <div class="slider-item">
        <label>强度大小</label>
        <input type="range" min="0" max="2" step="0.05" value="${f.val}" oninput="selectedField.val=parseFloat(this.value)">
      </div>
      ${
        f.type === "E"
          ? `<div class="slider-item">
              <label>电场方向: <span id="e-deg-val" style="color:#e67e22">${f.angle}</span>°</label>
              <input type="range" min="0" max="360" step="5" value="${f.angle}" oninput="selectedField.angle=parseInt(this.value); document.getElementById('e-deg-val').innerText=this.value">
            </div>`
          : `<div class="slider-item">
              <label>磁场方向</label>
              <select onchange="selectedField.bDirection=parseInt(this.value)" style="width:100%"><option value="1" ${f.bDirection === 1 ? "selected" : ""}>垂直纸面向里 (⊗)</option><option value="-1" ${f.bDirection === -1 ? "selected" : ""}>垂直纸面向外 (⊙)</option></select>
            </div>`
      }
      <button onclick="fields=fields.filter(i=>i!==selectedField); selectField(null);" style="width:100%; color:#d63031; margin-top:5px">移除该区域</button>
    </div>`;
}

function resetSim() {
  const q = parseFloat(document.getElementById("q-val").value),
    v0 = parseFloat(document.getElementById("v0-val").value),
    deg =
      (parseFloat(document.getElementById("deg-val").value) * Math.PI) / 180;
  particle.x = particle.startX;
  particle.y = particle.startY;
  particle.vx = v0 * Math.cos(deg);
  particle.vy = v0 * Math.sin(deg);
  particle.history = [];
  isRunning = false;
  document.getElementById("playBtn").innerText = "▶ 运行";
}

function snap(val) {
  return document.getElementById("enableSnap").checked
    ? Math.round(val / SNAP_SIZE) * SNAP_SIZE
    : val;
}

function updateLoop() {
  if (isRunning) {
    const dt = 0.15,
      q = parseFloat(document.getElementById("q-val").value),
      m = parseFloat(document.getElementById("m-val").value);
    const gEnabled = document.getElementById("enableG").checked,
      gVal = parseFloat(document.getElementById("g-val").value);
    let Ex = 0,
      Ey = 0,
      Bz = 0;
    fields.forEach((f) => {
      if (f.isInside(particle.x, particle.y)) {
        if (f.type === "E") {
          const r = (f.angle * Math.PI) / 180;
          Ex += f.val * Math.cos(r);
          Ey += f.val * Math.sin(r);
        } else {
          Bz += f.val * f.bDirection;
        }
      }
    });
    const ax = (q * Ex) / m,
      ay = (q * Ey + (gEnabled ? m * gVal : 0)) / m;
    let v_mx = particle.vx + (ax * dt) / 2,
      v_my = particle.vy + (ay * dt) / 2;
    const t = ((q * Bz) / m) * (dt / 2),
      s = (2 * t) / (1 + t * t);
    const v_px = v_mx + (v_my - v_mx * t) * s,
      v_py = v_my - (v_mx + v_my * t) * s;
    particle.vx = v_px + (ax * dt) / 2;
    particle.vy = v_py + (ay * dt) / 2;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.forces.e = { x: q * Ex, y: q * Ey };
    particle.forces.b = { x: q * particle.vy * Bz, y: -q * particle.vx * Bz };
    particle.forces.g = { x: 0, y: gEnabled ? m * gVal : 0 };
    particle.forces.net = {
      x: particle.forces.e.x + particle.forces.b.x + particle.forces.g.x,
      y: particle.forces.e.y + particle.forces.b.y + particle.forces.g.y,
    };
    particle.history.push({ x: particle.x, y: particle.y });
    if (particle.history.length > 1500) particle.history.shift();
    updateStats();
  }
  draw();
  requestAnimationFrame(updateLoop);
}

function updateStats() {
  const h = (o) => Math.hypot(o.x, o.y).toFixed(2);
  document.getElementById("stats").innerHTML =
    `<div class="stats-title">数据面板</div>速率 v: ${Math.hypot(particle.vx, particle.vy).toFixed(2)} m/s<br>F<sub>e</sub>: ${h(particle.forces.e)} | f: ${h(particle.forces.b)} | G: ${h(particle.forces.g)} | <b>F<sub>合</sub>: ${h(particle.forces.net)}</b>`;
}

function draw() {
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.translate(view.x, view.y);
  ctx.scale(view.scale, view.scale);

  if (document.getElementById("showAxes").checked) {
    const startX = Math.floor(-view.x / view.scale / SNAP_SIZE) * SNAP_SIZE;
    const endX =
      Math.ceil((width - view.x) / view.scale / SNAP_SIZE) * SNAP_SIZE;
    const startY = Math.floor(-view.y / view.scale / SNAP_SIZE) * SNAP_SIZE;
    const endY =
      Math.ceil((height - view.y) / view.scale / SNAP_SIZE) * SNAP_SIZE;

    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1 / view.scale;
    for (let i = startX; i <= endX; i += SNAP_SIZE) {
      ctx.beginPath();
      ctx.moveTo(i, startY);
      ctx.lineTo(i, endY);
      ctx.stroke();
    }
    for (let i = startY; i <= endY; i += SNAP_SIZE) {
      ctx.beginPath();
      ctx.moveTo(startX, i);
      ctx.lineTo(endX, i);
      ctx.stroke();
    }
  }

  fields.forEach((f) => f.draw());

  ctx.beginPath();
  ctx.strokeStyle = "#95a5a6";
  ctx.lineWidth = 1.5 / view.scale;
  ctx.setLineDash([]);
  particle.history.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(particle.x, particle.y, 10, 0, Math.PI * 2);
  const q = parseFloat(document.getElementById("q-val").value);
  ctx.fillStyle = q > 0 ? "#e74c3c" : q < 0 ? "#2c3e50" : "#bdc3c7";
  ctx.fill();
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "bold 12px Arial";
  ctx.fillText(q > 0 ? "+q" : q < 0 ? "-q" : "0", particle.x, particle.y + 4);

  const fs = 20;
  if (document.getElementById("showVectV").checked)
    drawArrow(
      ctx,
      particle.x,
      particle.y,
      particle.x + particle.vx,
      particle.y + particle.vy,
      "#2ecc71",
      2,
      "v",
    );
  if (document.getElementById("showVectNet").checked)
    drawArrow(
      ctx,
      particle.x,
      particle.y,
      particle.x + particle.forces.net.x * fs,
      particle.y + particle.forces.net.y * fs,
      "#9b59b6",
      2.5,
      "F合",
    );
  if (document.getElementById("showVectE").checked)
    drawArrow(
      ctx,
      particle.x,
      particle.y,
      particle.x + particle.forces.e.x * fs,
      particle.y + particle.forces.e.y * fs,
      "#e74c3c",
      1.5,
      "Fe",
    );
  if (document.getElementById("showVectB").checked)
    drawArrow(
      ctx,
      particle.x,
      particle.y,
      particle.x + particle.forces.b.x * fs,
      particle.y + particle.forces.b.y * fs,
      "#3498db",
      1.5,
      "f",
    );
  if (document.getElementById("showVectG").checked)
    drawArrow(
      ctx,
      particle.x,
      particle.y,
      particle.x + particle.forces.g.x * fs,
      particle.y + particle.forces.g.y * fs,
      "#f1c40f",
      1.5,
      "G",
    );

  ctx.restore();
}

function onMouseDown(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;
  const { x: mx, y: my } = screenToWorld(sx, sy);

  if (e.button === 1 || e.button === 2) {
    isPanning = true;
    panStart = { x: sx - view.x, y: sy - view.y };
    canvas.style.cursor = "grabbing";
    return;
  }

  if (Math.hypot(mx - particle.x, my - particle.y) < 20 / view.scale) {
    dragTarget = "particle";
    isRunning = false;
    return;
  }

  for (let i = fields.length - 1; i >= 0; i--) {
    const f = fields[i];
    let rx = f.shape === "circle" ? f.x + f.r * 0.707 : f.x + f.w;
    let ry =
      f.shape === "circle"
        ? f.y + f.r * 0.707
        : f.shape === "tri"
          ? f.y
          : f.y + f.h;
    if (Math.hypot(mx - rx, my - ry) < 15 / view.scale) {
      selectedField = f;
      dragTarget = "resize";
      selectField(f);
      return;
    }
    if (f.isInside(mx, my)) {
      selectedField = f;
      dragTarget = "field";
      dragOffset.x = mx - f.x;
      dragOffset.y = my - f.y;
      selectField(f);
      return;
    }
  }

  selectField(null);
  isPanning = true;
  panStart = { x: sx - view.x, y: sy - view.y };
  canvas.style.cursor = "grabbing";
}

function onMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  if (isPanning) {
    view.x = sx - panStart.x;
    view.y = sy - panStart.y;
    return;
  }

  const { x: mx, y: my } = screenToWorld(sx, sy);

  if (dragTarget === "particle") {
    particle.x = particle.startX = snap(mx);
    particle.y = particle.startY = snap(my);
    particle.history = [];
  } else if (dragTarget === "field" && selectedField) {
    selectedField.x = snap(mx - dragOffset.x);
    selectedField.y = snap(my - dragOffset.y);
  } else if (dragTarget === "resize" && selectedField) {
    if (selectedField.shape === "rect") {
      selectedField.w = snap(mx - selectedField.x);
      selectedField.h = snap(my - selectedField.y);
    } else if (selectedField.shape === "circle") {
      selectedField.r = snap(
        Math.hypot(mx - selectedField.x, my - selectedField.y),
      );
    } else {
      selectedField.w = snap(mx - selectedField.x);
      selectedField.h = snap(my - selectedField.y);
    }
  }
}

function onMouseUp() {
  dragTarget = null;
  if (isPanning) {
    isPanning = false;
    canvas.style.cursor = "crosshair";
  }
}

function onWheel(e) {
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left;
  const sy = e.clientY - rect.top;

  const zoomFactor = e.deltaY < 0 ? 1.1 : 0.9;
  const newScale = Math.min(Math.max(view.scale * zoomFactor, 0.2), 5);

  const wx = (sx - view.x) / view.scale;
  const wy = (sy - view.y) / view.scale;

  view.scale = newScale;
  view.x = sx - wx * view.scale;
  view.y = sy - wy * view.scale;
}

document.getElementById("playBtn").onclick = function () {
  isRunning = !isRunning;
  this.innerText = isRunning ? "⏸ 暂停" : "▶ 继续";
};
["q", "m", "v0", "deg"].forEach((id) => {
  document.getElementById(id + "-val").oninput = function () {
    document.getElementById(id + "-txt").innerText = this.value;
    if (!isRunning) resetSim();
  };
});
init();

document
  .querySelector('[data-physim-events="e1"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      resetSim();
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e2"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("E", "rect");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e3"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("B", "rect");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e4"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("E", "circle");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e5"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("B", "circle");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e6"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("E", "tri");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e7"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      addField("B", "tri");
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e8"]')
  .addEventListener("click", function (event) {
    const result = function (event) {
      fields = [];
      selectField(null);
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
