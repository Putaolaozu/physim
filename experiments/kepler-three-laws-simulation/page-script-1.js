// ===== 程序化噪声与行星贴图生成 =====
function hashN(x, y) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = n ^ (n >>> 16);
  return (n & 0x7fffffff) / 0x7fffffff;
}

function smoothNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);

  return (
    (hashN(ix, iy) * (1 - u) + hashN(ix + 1, iy) * u) * (1 - v) +
    (hashN(ix, iy + 1) * (1 - u) + hashN(ix + 1, iy + 1) * u) * v
  );
}

function fbm(x, y, octaves) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    value += amp * smoothNoise(x * freq, y * freq);
    amp *= 0.5;
    freq *= 2;
  }
  return value;
}

function genTexture(width, height, planet) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  const imgData = ctx.createImageData(width, height);
  const data = imgData.data;

  for (let y = 0; y < height; y++) {
    const v = y / height;
    const lat = (v - 0.5) * Math.PI;
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const lon = u * Math.PI * 2;
      let r = 0,
        g = 0,
        b = 0;

      if (planet === "mercury") {
        const n = fbm(lon * 3, lat * 3, 5);
        const crater = fbm(lon * 8 + 10, lat * 8 + 10, 3) > 0.6 ? -35 : 0;
        r = g = b = Math.max(0, Math.min(255, 110 + n * 85 + crater));
      } else if (planet === "venus") {
        const n1 = fbm(lon * 2 + 5, lat * 2 + 5, 4);
        const n2 = fbm(lon * 5 + 20, lat * 5 + 20, 3) * 0.15;
        r = Math.max(0, Math.min(255, 185 + n1 * 55 + n2 * 40));
        g = Math.max(0, Math.min(255, 145 + n1 * 50 + n2 * 35));
        b = Math.max(0, Math.min(255, 85 + n1 * 35 + n2 * 25));
      } else if (planet === "earth") {
        const elev = fbm(lon * 3 + 12, lat * 3 + 12, 5);
        if (elev > 0.47) {
          const detail = fbm(lon * 6, lat * 6, 3);
          r = 35 + detail * 85;
          g = 115 + detail * 80;
          b = 25 + detail * 40;
          if (elev > 0.62) {
            r += 40;
            g -= 10;
            b -= 10;
          }
        } else {
          const depth = fbm(lon * 4, lat * 4, 3);
          r = 15 + depth * 25;
          g = 65 + depth * 65;
          b = 140 + depth * 75;
        }
        if (Math.abs(lat) > 1.15) {
          const ice = Math.min(1, (Math.abs(lat) - 1.15) / 0.35);
          r += (230 - r) * ice;
          g += (235 - g) * ice;
          b += (245 - b) * ice;
        }
        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));
      } else if (planet === "mars") {
        const n = fbm(lon * 3 + 30, lat * 3 + 30, 4);
        r = 155 + n * 75;
        g = 75 + n * 55;
        b = 45 + n * 30;
        const dark = fbm(lon * 5 + 50, lat * 5 + 50, 3);
        if (dark > 0.55) {
          r -= 45;
          g -= 25;
          b -= 15;
        }
        if (Math.abs(lat) > 1.25) {
          const ice = Math.min(1, (Math.abs(lat) - 1.25) / 0.3);
          r += (220 - r) * ice;
          g += (210 - g) * ice;
          b += (205 - b) * ice;
        }
        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));
      } else if (planet === "jupiter") {
        const band = Math.sin(lat * 12) * 0.5 + 0.5;
        const turb = fbm(lon * 4 + 40, lat * 6 + 40, 3) * 0.3;
        const t = band + turb;
        r = 155 + t * 65;
        g = 115 + t * 60;
        b = 75 + t * 45;
        // 大红斑
        const dLat = lat - -0.4;
        let dLon = lon - 2.5;
        if (dLon > Math.PI) dLon -= 2 * Math.PI;
        if (dLon < -Math.PI) dLon += 2 * Math.PI;
        const spotDist = Math.sqrt(dLat * dLat * 4 + dLon * dLon);
        if (spotDist < 0.3) {
          const f = 1 - spotDist / 0.3;
          r += (195 - r) * f * 0.7;
          g += (80 - g) * f * 0.7;
          b += (45 - b) * f * 0.7;
        }
        r = Math.max(0, Math.min(255, r));
        g = Math.max(0, Math.min(255, g));
        b = Math.max(0, Math.min(255, b));
      }

      const idx = (y * width + x) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

function preRenderSphere(texCanvas, radius, numFrames) {
  const frames = [];
  const size = radius * 2;
  const tw = texCanvas.width;
  const th = texCanvas.height;
  const tData = texCanvas.getContext("2d").getImageData(0, 0, tw, th).data;

  for (let f = 0; f < numFrames; f++) {
    const rot = (f / numFrames) * Math.PI * 2;
    const fc = document.createElement("canvas");
    fc.width = size;
    fc.height = size;
    const fCtx = fc.getContext("2d");
    const imgData = fCtx.createImageData(size, size);
    const data = imgData.data;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const nx = (x - radius) / radius;
        const ny = (y - radius) / radius;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;

        const nz = Math.sqrt(1 - r2);
        const lon = Math.atan2(nx, nz) + rot;
        const lat = Math.asin(Math.max(-1, Math.min(1, -ny)));

        let u = (lon / (Math.PI * 2) + 0.5) % 1;
        if (u < 0) u += 1;
        let v = Math.max(0, Math.min(1, lat / Math.PI + 0.5));

        let tx = Math.floor(u * tw) % tw;
        if (tx < 0) tx += tw;
        let ty = Math.floor(v * th) % th;
        if (ty < 0) ty += th;

        const tIdx = (ty * tw + tx) * 4;
        const dIdx = (y * size + x) * 4;
        const light =
          0.22 + 0.78 * Math.max(0, nz * 0.85 + nx * 0.2 - ny * 0.08);

        data[dIdx] = Math.min(255, tData[tIdx] * light);
        data[dIdx + 1] = Math.min(255, tData[tIdx + 1] * light);
        data[dIdx + 2] = Math.min(255, tData[tIdx + 2] * light);
        data[dIdx + 3] = 255;
      }
    }
    fCtx.putImageData(imgData, 0, 0);
    frames.push(fc);
  }
  return frames;
}

const TM = {
  textures: {},
  frames: {},
  SPHERE_R: 24,
  NUM_FRAMES: 36,
  realUrls: {
    mercury: "../../sim/innolab-assets/planets/mercury.jpg",
    venus: "../../sim/innolab-assets/planets/venus.jpg",
    earth: "../../sim/innolab-assets/planets/earth.jpg",
    mars: "../../sim/innolab-assets/planets/mars.jpg",
    jupiter: "../../sim/innolab-assets/planets/jupiter.jpg",
  },
  init() {
    Object.keys(this.realUrls).forEach((key) => {
      this.textures[key] = genTexture(256, 128, key);
    });
    this.buildAll();
    this.loadReal();
  },
  buildAll() {
    Object.keys(this.realUrls).forEach((key) => this.buildOne(key));
  },
  buildOne(key) {
    this.frames[key] = preRenderSphere(
      this.textures[key],
      this.SPHERE_R,
      this.NUM_FRAMES,
    );
  },
  loadReal() {
    for (const [key, url] of Object.entries(this.realUrls)) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 128;
        c.getContext("2d").drawImage(img, 0, 0, 256, 128);
        this.textures[key] = c;
        this.buildOne(key);
      };
      img.onerror = () => {};
      img.src = url;
    }
  },
  draw(ctx, key, x, y, radius, rot) {
    const frames = this.frames[key];
    if (!frames || !frames.length) return;
    const norm = (((rot / (Math.PI * 2)) % 1) + 1) % 1;
    const idx = Math.floor(norm * frames.length) % frames.length;
    ctx.drawImage(frames[idx], x - radius, y - radius, radius * 2, radius * 2);
  },
  drawGlow(ctx, key, x, y, radius, rot, glowColor) {
    const grad = ctx.createRadialGradient(
      x,
      y,
      radius * 0.5,
      x,
      y,
      radius * 2.5,
    );
    grad.addColorStop(0, glowColor || "rgba(0,232,162,0.15)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.beginPath();
    ctx.arc(x, y, radius * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    this.draw(ctx, key, x, y, radius, rot);
  },
};

// ===== 开普勒轨道力学辅助函数 =====
function solveKepler(M, e) {
  let E = M;
  for (let i = 0; i < 30; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-10) break;
  }
  return E;
}

function orbPos(a, e, E) {
  return {
    x: a * (Math.cos(E) - e),
    y: a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E),
  };
}

function orbSpeed(e, E) {
  const oneMinusE2 = Math.max(0, 1 - e * e);
  return (
    Math.sqrt(
      Math.sin(E) * Math.sin(E) + oneMinusE2 * Math.cos(E) * Math.cos(E),
    ) / Math.max(0.001, 1 - e * Math.cos(E))
  );
}

function sweepArea(a, e, M1, M2, steps) {
  let area = 0;
  let px = 0;
  let py = 0;
  for (let i = 0; i <= steps; i++) {
    const M = M1 + ((M2 - M1) * i) / steps;
    const p = orbPos(a, e, solveKepler(M, e));
    if (i > 0) {
      area += 0.5 * Math.abs(px * p.y - p.x * py);
    }
    px = p.x;
    py = p.y;
  }
  return area;
}

function setupCanvas(canvas) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  canvas.style.width = `${rect.width}px`;
  canvas.style.height = `${rect.height}px`;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

function drawSun(ctx, x, y, radius) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, "rgba(255,200,120,1)");
  grad.addColorStop(0.25, "rgba(255,140,50,0.85)");
  grad.addColorStop(0.6, "rgba(255,107,43,0.15)");
  grad.addColorStop(1, "rgba(255,107,43,0)");
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, radius * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = "#fff4e0";
  ctx.fill();
}

function drawOrbitPath(ctx, cx, cy, a, e) {
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const E = (i / 160) * Math.PI * 2;
    const p = orbPos(a, e, E);
    if (i === 0) ctx.moveTo(cx + p.x, cy - p.y);
    else ctx.lineTo(cx + p.x, cy - p.y);
  }
  ctx.closePath();
  ctx.strokeStyle = "rgba(255,107,43,0.15)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

// ===== 背景星空 =====
function initStarfield() {
  const canvas = document.getElementById("starfield");
  const dpr = window.devicePixelRatio || 1;
  let w = window.innerWidth;
  let h = window.innerHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const stars = Array.from({ length: 350 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 1.3 + 0.3,
    base: Math.random() * 0.45 + 0.3,
    spd: Math.random() * 0.003 + 0.001,
    ph: Math.random() * Math.PI * 2,
  }));

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      const alpha = s.base + 0.3 * Math.sin(t * s.spd + s.ph);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220,215,200,${alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.addEventListener("resize", () => {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars.forEach((s) => {
      s.x = Math.random() * w;
      s.y = Math.random() * h;
    });
  });
}

// ===== 选项卡切换 =====
let currentTab = 0;
const tabs = document.querySelectorAll(".tab-btn");
const sections = [
  document.getElementById("law1"),
  document.getElementById("law2"),
  document.getElementById("law3"),
];

tabs.forEach((btn) =>
  btn.addEventListener("click", () => {
    const idx = parseInt(btn.dataset.tab);
    if (idx === currentTab) return;
    tabs[currentTab].classList.remove("active");
    sections[currentTab].classList.remove("active");
    currentTab = idx;
    tabs[idx].classList.add("active");
    sections[idx].classList.add("active");
    initLaw(idx);
  }),
);

// ===== 开普勒第一定律：椭圆定律 =====
let law1 = { animId: null, M: 0, trail: [], planet: "earth", rot: 0 };

document.getElementById("p1btns").addEventListener("click", (ev) => {
  const btn = ev.target.closest(".p-btn");
  if (!btn) return;
  document
    .querySelectorAll("#p1btns .p-btn")
    .forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  law1.planet = btn.dataset.planet;
  law1.trail = [];
});

function initLaw1() {
  const c1 = document.getElementById("c1");
  const c1chart = document.getElementById("c1chart");
  const { ctx, w, h } = setupCanvas(c1);
  const { ctx: cCtx, w: cw, h: ch } = setupCanvas(c1chart);

  const cx = w / 2;
  const cy = h / 2;
  const a = Math.min(w, h) * 0.34;
  law1.trail = [];

  const getE = () => parseInt(document.getElementById("e1").value) / 100;
  const getSpd = () => parseInt(document.getElementById("spd1").value) / 10;

  function buildSpeedCurve(e) {
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const m = (i / 180) * Math.PI * 2;
      pts.push({ m, v: orbSpeed(e, solveKepler(m, e)) });
    }
    return pts;
  }

  let speedCurve = buildSpeedCurve(getE());
  let lastE = getE();

  function drawChart(M) {
    const e = getE();
    if (Math.abs(e - lastE) > 0.001) {
      speedCurve = buildSpeedCurve(e);
      lastE = e;
    }

    const pad = { l: 48, r: 16, t: 20, b: 30 };
    const pw = cw - pad.l - pad.r;
    const ph = ch - pad.t - pad.b;
    cCtx.clearRect(0, 0, cw, ch);

    let vMin = Infinity;
    let vMax = -Infinity;
    for (const pt of speedCurve) {
      if (pt.v < vMin) vMin = pt.v;
      if (pt.v > vMax) vMax = pt.v;
    }
    vMin *= 0.9;
    vMax *= 1.1;
    if (vMax - vMin < 0.01) {
      vMin -= 0.5;
      vMax += 0.5;
    }

    // 网格线
    cCtx.strokeStyle = "rgba(255,255,255,0.04)";
    cCtx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ph * i) / 4;
      cCtx.beginPath();
      cCtx.moveTo(pad.l, y);
      cCtx.lineTo(pad.l + pw, y);
      cCtx.stroke();
    }
    for (let i = 0; i <= 4; i++) {
      const x = pad.l + (pw * i) / 4;
      cCtx.beginPath();
      cCtx.moveTo(x, pad.t);
      cCtx.lineTo(x, pad.t + ph);
      cCtx.stroke();
    }

    // 面积渐变填充
    cCtx.beginPath();
    cCtx.moveTo(pad.l, pad.t + ph);
    for (const pt of speedCurve) {
      cCtx.lineTo(
        pad.l + (pt.m / (Math.PI * 2)) * pw,
        pad.t + ph - ((pt.v - vMin) / (vMax - vMin)) * ph,
      );
    }
    cCtx.lineTo(pad.l + pw, pad.t + ph);
    cCtx.closePath();
    const areaGrad = cCtx.createLinearGradient(0, pad.t, 0, pad.t + ph);
    areaGrad.addColorStop(0, "rgba(0,232,162,0.15)");
    areaGrad.addColorStop(1, "rgba(0,232,162,0)");
    cCtx.fillStyle = areaGrad;
    cCtx.fill();

    // 速度曲线
    cCtx.beginPath();
    for (let i = 0; i < speedCurve.length; i++) {
      const x = pad.l + (speedCurve[i].m / (Math.PI * 2)) * pw;
      const y = pad.t + ph - ((speedCurve[i].v - vMin) / (vMax - vMin)) * ph;
      if (i === 0) cCtx.moveTo(x, y);
      else cCtx.lineTo(x, y);
    }
    cCtx.strokeStyle = "#00e8a2";
    cCtx.lineWidth = 1.8;
    cCtx.stroke();

    // 当前相位指示点
    const mNorm = ((M % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const vCur = orbSpeed(e, solveKepler(mNorm, e));
    const curX = pad.l + (mNorm / (Math.PI * 2)) * pw;
    const curY = pad.t + ph - ((vCur - vMin) / (vMax - vMin)) * ph;

    cCtx.beginPath();
    cCtx.moveTo(curX, pad.t);
    cCtx.lineTo(curX, pad.t + ph);
    cCtx.strokeStyle = "rgba(255,255,255,0.1)";
    cCtx.lineWidth = 1;
    cCtx.stroke();

    const dotGrad = cCtx.createRadialGradient(curX, curY, 0, curX, curY, 10);
    dotGrad.addColorStop(0, "rgba(0,232,162,0.8)");
    dotGrad.addColorStop(1, "rgba(0,232,162,0)");
    cCtx.beginPath();
    cCtx.arc(curX, curY, 10, 0, Math.PI * 2);
    cCtx.fillStyle = dotGrad;
    cCtx.fill();

    cCtx.beginPath();
    cCtx.arc(curX, curY, 3, 0, Math.PI * 2);
    cCtx.fillStyle = "#b0ffe8";
    cCtx.fill();

    // 坐标轴文字
    cCtx.font = '10px "Noto Sans SC"';
    cCtx.fillStyle = "rgba(107,122,146,0.7)";
    cCtx.textAlign = "center";
    cCtx.fillText("0", pad.l, pad.t + ph + 14);
    cCtx.fillText("π/2", pad.l + pw * 0.25, pad.t + ph + 14);
    cCtx.fillText("π", pad.l + pw * 0.5, pad.t + ph + 14);
    cCtx.fillText("3π/2", pad.l + pw * 0.75, pad.t + ph + 14);
    cCtx.fillText("2π", pad.l + pw, pad.t + ph + 14);
    cCtx.fillText("轨道相位（时间）", pad.l + pw / 2, pad.t + ph + 26);

    cCtx.textAlign = "right";
    cCtx.fillText(vMax.toFixed(2), pad.l - 6, pad.t + 4);
    cCtx.fillText(vMin.toFixed(2), pad.l - 6, pad.t + ph + 4);

    cCtx.save();
    cCtx.translate(12, pad.t + ph / 2);
    cCtx.rotate(-Math.PI / 2);
    cCtx.textAlign = "center";
    cCtx.fillText("速度", 0, 0);
    cCtx.restore();

    cCtx.font = '9px "Noto Sans SC"';
    cCtx.textAlign = "left";
    cCtx.fillStyle = "rgba(0,232,162,0.6)";
    const vMaxExact = Math.sqrt(Math.max(0.001, (1 + e) / (1 - e)));
    const vMinExact = Math.sqrt(Math.max(0.001, (1 - e) / (1 + e)));
    cCtx.fillText(`v_max=${vMaxExact.toFixed(2)}`, pad.l + pw + 4, pad.t + 8);
    cCtx.fillText(`v_min=${vMinExact.toFixed(2)}`, pad.l + pw + 4, pad.t + ph);
  }

  function frame() {
    const e = getE();
    const spd = getSpd();
    const b = a * Math.sqrt(Math.max(0.001, 1 - e * e));
    const c = a * e;

    document.getElementById("e1Val").textContent = e.toFixed(2);
    document.getElementById("spd1Val").textContent = `${spd.toFixed(1)}x`;
    document.getElementById("d1a").textContent = (a / 100).toFixed(2);
    document.getElementById("d1b").textContent = (b / 100).toFixed(2);
    document.getElementById("d1c").textContent = (c / 100).toFixed(2);

    ctx.clearRect(0, 0, w, h);
    drawOrbitPath(ctx, cx, cy, a, e);

    // 长短轴虚线
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "rgba(255,107,43,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - a + c, cy);
    ctx.lineTo(cx + a + c, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + c, cy - b);
    ctx.lineTo(cx + c, cy + b);
    ctx.stroke();
    ctx.setLineDash([]);

    // 空焦点 F₂
    if (e > 0.15) {
      ctx.beginPath();
      ctx.arc(cx + 2 * c, cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,107,43,0.2)";
      ctx.fill();
      ctx.font = '10px "Noto Sans SC"';
      ctx.fillStyle = "rgba(255,107,43,0.3)";
      ctx.textAlign = "center";
      ctx.fillText("F₂", cx + 2 * c, cy - 8);
    }

    if (e > 0.05) {
      ctx.font = '11px "Noto Sans SC"';
      ctx.fillStyle = "rgba(255,107,43,0.45)";
      ctx.textAlign = "center";
      ctx.fillText("a", cx + a + c + 12, cy + 4);
      ctx.fillText("b", cx + c + 10, cy - b - 6);
    }

    if (e > 0.1) {
      ctx.font = '10px "Noto Sans SC"';
      ctx.fillStyle = "rgba(240,230,214,0.4)";
      ctx.textAlign = "center";
      const peri = orbPos(a, e, 0);
      const aph = orbPos(a, e, Math.PI);
      ctx.fillText("近日点", cx + peri.x, cy - peri.y - 14);
      ctx.fillText("远日点", cx + aph.x, cy - aph.y + 18);
    }

    law1.M += 0.008 * spd;
    if (law1.M > Math.PI * 2) law1.M -= Math.PI * 2;
    law1.rot += 0.015 * spd;

    const E = solveKepler(law1.M, e);
    const p = orbPos(a, e, E);
    const px = cx + p.x;
    const py = cy - p.y;
    const pRadius = Math.min(18, a * 0.1);

    // 拖尾
    law1.trail.push({ x: px, y: py });
    if (law1.trail.length > 75) law1.trail.shift();
    for (let i = 1; i < law1.trail.length; i++) {
      ctx.beginPath();
      ctx.moveTo(law1.trail[i - 1].x, law1.trail[i - 1].y);
      ctx.lineTo(law1.trail[i].x, law1.trail[i].y);
      ctx.strokeStyle = `rgba(0,232,162,${(i / law1.trail.length) * 0.5})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 矢径
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    ctx.stroke();

    drawSun(ctx, cx, cy, 24);
    const glowMap = {
      earth: "rgba(77,166,255,0.18)",
      mars: "rgba(224,112,64,0.18)",
      mercury: "rgba(176,168,152,0.15)",
      jupiter: "rgba(212,165,106,0.18)",
    };
    TM.drawGlow(
      ctx,
      law1.planet,
      px,
      py,
      pRadius,
      law1.rot,
      glowMap[law1.planet] || "rgba(0,232,162,0.15)",
    );

    drawChart(law1.M);
    law1.animId = requestAnimationFrame(frame);
  }

  if (law1.animId) cancelAnimationFrame(law1.animId);
  frame();
}

// ===== 开普勒第二定律：面积定律 =====
let law2 = { animId: null, M: 0, rot: 0 };

function initLaw2() {
  const c2 = document.getElementById("c2");
  const { ctx, w, h } = setupCanvas(c2);
  const cx = w / 2;
  const cy = h / 2;
  const a = Math.min(w, h) * 0.32;

  const getE = () => parseInt(document.getElementById("e2").value) / 100;
  const getSeg = () => parseInt(document.getElementById("seg").value);

  function updateAreaList() {
    const e = getE();
    const seg = getSeg();
    const areas = [];
    for (let i = 0; i < seg; i++) {
      areas.push(
        sweepArea(
          a,
          e,
          (i / seg) * Math.PI * 2,
          ((i + 1) / seg) * Math.PI * 2,
          30,
        ),
      );
    }

    const listEl = document.getElementById("areaList");
    listEl.innerHTML = "";
    const rowBg = ["rgba(255,107,43,0.18)", "rgba(0,232,162,0.15)"];
    const dotBg = ["background:var(--accent)", "background:var(--planet)"];

    areas.forEach((val, idx) => {
      const row = document.createElement("div");
      row.className = "area-row";
      row.style.background = rowBg[idx % 2];
      row.innerHTML =
        `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;${dotBg[idx % 2]};margin-right:6px"></span>` +
        `<span style="color:var(--muted)">扇形 ${idx + 1}</span>` +
        `<span style="color:var(--fg);font-weight:600;font-variant-numeric:tabular-nums">${val.toFixed(0)}</span>`;
      listEl.appendChild(row);
    });
  }

  function frame() {
    const e = getE();
    const seg = getSeg();
    document.getElementById("e2Val").textContent = e.toFixed(2);
    document.getElementById("segVal").textContent = seg;

    ctx.clearRect(0, 0, w, h);
    const fillColors = ["rgba(255,107,43,0.12)", "rgba(0,232,162,0.1)"];
    const strokeColors = ["rgba(255,107,43,0.3)", "rgba(0,232,162,0.25)"];

    for (let i = 0; i < seg; i++) {
      const M1 = (i / seg) * Math.PI * 2;
      const M2 = ((i + 1) / seg) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let j = 0; j <= 30; j++) {
        const M = M1 + ((M2 - M1) * j) / 30;
        const p = orbPos(a, e, solveKepler(M, e));
        ctx.lineTo(cx + p.x, cy - p.y);
      }
      ctx.closePath();
      ctx.fillStyle = fillColors[i % 2];
      ctx.fill();
      ctx.strokeStyle = strokeColors[i % 2];
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    drawOrbitPath(ctx, cx, cy, a, e);

    law2.M += 0.006;
    if (law2.M > Math.PI * 2) law2.M -= Math.PI * 2;
    law2.rot += 0.015;

    const p = orbPos(a, e, solveKepler(law2.M, e));
    const px = cx + p.x;
    const py = cy - p.y;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    drawSun(ctx, cx, cy, 24);
    TM.drawGlow(
      ctx,
      "earth",
      px,
      py,
      Math.min(16, a * 0.09),
      law2.rot,
      "rgba(77,166,255,0.15)",
    );

    law2.animId = requestAnimationFrame(frame);
  }

  document.getElementById("e2").addEventListener("input", updateAreaList);
  document.getElementById("seg").addEventListener("input", updateAreaList);
  if (law2.animId) cancelAnimationFrame(law2.animId);
  updateAreaList();
  frame();
}

// ===== 开普勒第三定律：周期定律 =====
let law3 = { animId: null, time: 0, rots: {} };
const planets = [
  {
    name: "水星",
    key: "mercury",
    a: 0.387,
    T: 0.241,
    color: "#b0a898",
    drawSize: 8,
  },
  {
    name: "金星",
    key: "venus",
    a: 0.723,
    T: 0.615,
    color: "#e8c87a",
    drawSize: 10,
  },
  { name: "地球", key: "earth", a: 1, T: 1, color: "#4da6ff", drawSize: 11 },
  {
    name: "火星",
    key: "mars",
    a: 1.524,
    T: 1.881,
    color: "#e07040",
    drawSize: 9,
  },
  {
    name: "木星",
    key: "jupiter",
    a: 5.203,
    T: 11.86,
    color: "#d4a56a",
    drawSize: 18,
  },
];

planets.forEach((p) => {
  p.phase = Math.random() * Math.PI * 2;
  law3.rots[p.key] = 0;
});

function initLaw3() {
  const c3 = document.getElementById("c3");
  const { ctx, w, h } = setupCanvas(c3);
  const cx = w / 2;
  const cy = h / 2;
  const maxR = Math.min(w, h) * 0.43;

  const scaleR = (au) => maxR * Math.pow(au / 5.2, 0.38);

  // 填充验证表格
  const tbody = document.getElementById("t3body");
  tbody.innerHTML = "";
  planets.forEach((p) => {
    const t2 = p.T * p.T;
    const a3 = p.a * p.a * p.a;
    const tr = document.createElement("tr");
    tr.innerHTML =
      `<td style="color:${p.color};font-weight:600">${p.name}</td>` +
      `<td>${p.a.toFixed(3)}</td>` +
      `<td>${p.T.toFixed(3)}</td>` +
      `<td>${t2.toFixed(3)}</td>` +
      `<td>${a3.toFixed(3)}</td>` +
      `<td>${(t2 / a3).toFixed(3)}</td>`;
    tbody.appendChild(tr);
  });

  const renderPlanets = planets.map((p) => ({ ...p, r: scaleR(p.a) }));

  function frame() {
    const spd = parseInt(document.getElementById("spd3").value) / 10;
    document.getElementById("spd3Val").textContent = `${spd.toFixed(1)}x`;
    law3.time += 0.002 * spd;

    ctx.clearRect(0, 0, w, h);

    // 轨道与刻度
    renderPlanets.forEach((p) => {
      ctx.beginPath();
      ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = `${p.color}0d`;
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = `${p.color}20`;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, p.r, 0, Math.PI * 2);
      ctx.strokeStyle = `${p.color}55`;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([]);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const ang = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(
          cx + p.r * Math.cos(ang),
          cy - p.r * Math.sin(ang),
          1.5,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = `${p.color}35`;
        ctx.fill();
      }
    });

    // AU 标注
    const labelAng = -Math.PI / 4;
    renderPlanets.forEach((p) => {
      const x1 = cx + p.r * Math.cos(labelAng);
      const y1 = cy - p.r * Math.sin(labelAng);
      const x2 = cx + (p.r + 12) * Math.cos(labelAng);
      const y2 = cy - (p.r + 12) * Math.sin(labelAng);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = `${p.color}30`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.font = '600 9px "Noto Sans SC"';
      ctx.fillStyle = `${p.color}88`;
      ctx.textAlign = "left";
      ctx.fillText(`${p.a.toFixed(2)} AU`, x2 + 4, y2 + 3);
    });

    drawSun(ctx, cx, cy, 22);

    // 行星与拖尾
    renderPlanets.forEach((p) => {
      const ang = p.phase + (law3.time / p.T) * Math.PI * 2;
      const px = cx + p.r * Math.cos(ang);
      const py = cy - p.r * Math.sin(ang);

      law3.rots[p.key] += 0.01 * spd;
      TM.drawGlow(
        ctx,
        p.key,
        px,
        py,
        p.drawSize,
        law3.rots[p.key],
        `${p.color}30`,
      );

      const labelY = py - p.drawSize - 10;
      ctx.font = 'bold 11px "Noto Sans SC"';
      const tw = ctx.measureText(p.name).width;
      ctx.fillStyle = "rgba(8,12,20,0.65)";
      ctx.beginPath();
      ctx.roundRect(px - tw / 2 - 4, labelY - 9, tw + 8, 16, 4);
      ctx.fill();
      ctx.fillStyle = p.color;
      ctx.textAlign = "center";
      ctx.fillText(p.name, px, labelY);

      const arcLen = 0.15 + 0.3 * (1 / p.T);
      ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const aSeg = ang - arcLen * (i / 20);
        const tx = cx + p.r * Math.cos(aSeg);
        const ty = cy - p.r * Math.sin(aSeg);
        if (i === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      }
      const alphaHex = Math.floor(255 * (1 - 0.5 / p.T))
        .toString(16)
        .padStart(2, "0");
      ctx.strokeStyle = `${p.color}${alphaHex}`;
      ctx.lineWidth = 1.5;
      ctx.lineCap = "round";
      ctx.stroke();
    });

    ctx.font = '9px "Noto Sans SC"';
    ctx.fillStyle = "rgba(107,122,146,0.35)";
    ctx.textAlign = "center";
    ctx.fillText("轨道半径经非线性缩放以便同时展示", cx, h - 12);

    law3.animId = requestAnimationFrame(frame);
  }

  if (law3.animId) cancelAnimationFrame(law3.animId);
  frame();
}

// ===== 统一调度与初始化 =====
function initLaw(idx) {
  if (law1.animId) {
    cancelAnimationFrame(law1.animId);
    law1.animId = null;
  }
  if (law2.animId) {
    cancelAnimationFrame(law2.animId);
    law2.animId = null;
  }
  if (law3.animId) {
    cancelAnimationFrame(law3.animId);
    law3.animId = null;
  }
  requestAnimationFrame(() => {
    if (idx === 0) initLaw1();
    else if (idx === 1) initLaw2();
    else initLaw3();
  });
}

let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => initLaw(currentTab), 150);
});

window.addEventListener("DOMContentLoaded", () => {
  TM.init();
  initStarfield();
  initLaw(0);
});
