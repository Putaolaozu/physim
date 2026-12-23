// 物理常量（长度单位 km，引力常量单位 km³/(kg·s²)）
const G = 6.6743e-20;
const M_earth = 5.972e24;
const mu = G * M_earth;
const R_earth = 6371;
const h1 = 600;
const h2 = 35786;
const r1 = R_earth + h1;
const r2 = R_earth + h2;

// 仿真状态
let isPaused = false;
let state = "INNER"; // INNER | TRANSFER | OUTER
let angle = Math.PI;
let speedMultiplier = 135;
let displayScale = 0.01;
let thrustEffect = { active: false };
let lastChartUpdate = 0;

// 图表与数据缓存
const charts = {};
let chartData = { h: [], v: [], acc: [], w: [], t: [] };
const MAX_POINTS = 50;
let accSmoothCache = [];
const SMOOTH_WINDOW = 3;

const canvas = document.getElementById("mainCanvas");
const ctx = canvas.getContext("2d", { alpha: false });

function initCharts() {
  const configs = [
    { id: "velocity", color: "#00f2ff", precision: 3, min: 0 },
    { id: "acceleration", color: "#ffcc00", precision: 4, min: 0 },
    { id: "angularSpeed", color: "#ff4d4d", precision: 7, min: 0 },
    { id: "period", color: "#00ff99", precision: 1, min: 0 },
  ];

  configs.forEach((cfg) => {
    const el = document.getElementById(`${cfg.id}Chart`);
    const chart = echarts.init(el);

    chart.setOption({
      animation: false,
      grid: { left: "15%", right: "5%", top: "10%", bottom: "15%" },
      xAxis: {
        type: "category",
        data: [],
        axisLine: { show: false },
        axisLabel: { color: "#6688aa", fontSize: 10, interval: 9 },
      },
      yAxis: {
        type: "value",
        scale: false,
        splitNumber: 5,
        min: cfg.min,
        max: "dataMax",
        splitLine: { lineStyle: { color: "rgba(255,255,255,0.05)" } },
        axisLabel: {
          color: "#6688aa",
          fontSize: 10,
          formatter(value) {
            if (cfg.id === "acceleration") {
              if (value < 0.1) return value.toFixed(4);
              if (value < 1) return value.toFixed(3);
              return value.toFixed(2);
            }
            if (cfg.id === "angularSpeed") return value.toFixed(7);
            if (cfg.id === "velocity") return value.toFixed(3);
            return value.toFixed(1);
          },
        },
      },
      series: [
        {
          type: "line",
          smooth: true,
          showSymbol: false,
          lineStyle: { width: 2, color: cfg.color },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: `${cfg.color}33` },
              { offset: 1, color: `${cfg.color}00` },
            ]),
          },
          data: [],
        },
      ],
    });

    charts[cfg.id] = chart;
  });
}

function smoothData(value, cache, windowSize) {
  cache.push(parseFloat(value));
  if (cache.length > windowSize) cache.shift();
  const sum = cache.reduce((acc, item) => acc + item, 0);
  return (sum / cache.length).toFixed(4);
}

// 背景星空
const stars = Array.from({ length: 150 }, () => ({
  x: Math.random(),
  y: Math.random(),
  s: Math.random() * 1.5,
}));

function drawSpace() {
  ctx.fillStyle = "#020205";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ffffff";
  stars.forEach((star) => {
    ctx.globalAlpha = 0.3 + Math.random() * 0.4;
    ctx.beginPath();
    ctx.arc(
      star.x * canvas.width,
      star.y * canvas.height,
      star.s,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function drawOrbit(cx, cy, radiusKm, color) {
  ctx.save();
  ctx.beginPath();
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = color;
  ctx.shadowBlur = 10;
  ctx.shadowColor = color;
  ctx.arc(cx, cy, radiusKm * displayScale, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawEarth(cx, cy) {
  const r = R_earth * displayScale;
  const grad = ctx.createRadialGradient(
    cx - r * 0.2,
    cy - r * 0.2,
    r * 0.1,
    cx,
    cy,
    r,
  );
  grad.addColorStop(0, "#4facfe");
  grad.addColorStop(1, "#003366");

  ctx.save();
  ctx.shadowBlur = 20;
  ctx.shadowColor = "#4facfeaa";
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function drawSatellite(x, y, rotation) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  if (thrustEffect.active) {
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(-18 - Math.random() * 10, 0);
    ctx.strokeStyle = "#ffaa00";
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // 卫星主体与太阳能板
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(-5, -3, 10, 6);
  ctx.fillStyle = "#3366ff";
  ctx.fillRect(-12, -2, 6, 4);
  ctx.fillRect(6, -2, 6, 4);

  ctx.restore();
}

function getParams(r, isTransfer = false, a = 0) {
  const v = isTransfer ? Math.sqrt(mu * (2 / r - 1 / a)) : Math.sqrt(mu / r);
  const t = 2 * Math.PI * Math.sqrt(Math.pow(isTransfer ? a : r, 3) / mu);
  return {
    v,
    acc: (v * v) / r,
    w: v / r,
    t,
  };
}

function pushChartData(heightKm, params) {
  chartData.h.push(Math.round(heightKm));
  chartData.v.push(params.v.toFixed(3));
  chartData.acc.push(
    smoothData((params.acc * 1000).toFixed(4), accSmoothCache, SMOOTH_WINDOW),
  );
  chartData.w.push(params.w.toFixed(7));
  chartData.t.push((params.t / 60).toFixed(1));

  if (chartData.h.length > MAX_POINTS) {
    Object.values(chartData).forEach((arr) => arr.shift());
  }

  const labels = chartData.h;
  charts.velocity.setOption({
    xAxis: { data: labels },
    series: [{ data: chartData.v }],
  });
  charts.acceleration.setOption({
    xAxis: { data: labels },
    series: [{ data: chartData.acc }],
  });
  charts.angularSpeed.setOption({
    xAxis: { data: labels },
    series: [{ data: chartData.w }],
  });
  charts.period.setOption({
    xAxis: { data: labels },
    series: [{ data: chartData.t }],
  });
}

function update(timestamp) {
  if (!isPaused) {
    const dt = 0.016;
    const aTransfer = (r1 + r2) / 2;
    const eTransfer = (r2 - r1) / (r2 + r1);

    let r;
    let params;

    if (state === "INNER") {
      r = r1;
      params = getParams(r);
      angle += params.w * speedMultiplier * dt * 5;
      if (angle >= Math.PI * 2) {
        state = "TRANSFER";
        angle = 0;
        triggerThrust();
      }
    } else if (state === "TRANSFER") {
      r =
        (aTransfer * (1 - eTransfer ** 2)) / (1 + eTransfer * Math.cos(angle));
      params = getParams(r, true, aTransfer);
      angle += params.w * speedMultiplier * dt * 5;
      if (angle >= Math.PI) {
        state = "OUTER";
        angle = Math.PI;
        triggerThrust();
      }
    } else {
      r = r2;
      params = getParams(r);
      angle += params.w * speedMultiplier * dt * 5;
      if (angle >= Math.PI * 2) {
        angle -= Math.PI * 2;
      }
    }

    updateUI(r, params);
    if (timestamp - lastChartUpdate > 100) {
      pushChartData(r - R_earth, params);
      lastChartUpdate = timestamp;
    }
  }

  render();
  requestAnimationFrame(update);
}

function render() {
  const dpr = window.devicePixelRatio || 1;
  const cx = canvas.width / (2 * dpr);
  const cy = canvas.height / (2 * dpr);

  drawSpace();
  drawOrbit(cx, cy, r1, "rgba(0, 242, 255, 0.2)");
  drawOrbit(cx, cy, r2, "rgba(0, 255, 153, 0.2)");

  // 转移椭圆轨道（虚线）
  const aTransfer = (r1 + r2) / 2;
  const cTransfer = aTransfer - r1;
  const bTransfer = Math.sqrt(aTransfer ** 2 - cTransfer ** 2);

  ctx.save();
  ctx.beginPath();
  ctx.setLineDash([4, 8]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(255, 204, 0, 0.3)";
  ctx.ellipse(
    cx - cTransfer * displayScale,
    cy,
    aTransfer * displayScale,
    bTransfer * displayScale,
    0,
    0,
    Math.PI * 2,
  );
  ctx.stroke();
  ctx.restore();

  drawEarth(cx, cy);

  let r;
  if (state === "INNER") {
    r = r1;
  } else if (state === "OUTER") {
    r = r2;
  } else {
    const eTransfer = (r2 - r1) / (r2 + r1);
    r = (aTransfer * (1 - eTransfer ** 2)) / (1 + eTransfer * Math.cos(angle));
  }

  const satX = cx + r * displayScale * Math.cos(angle);
  const satY = cy + r * displayScale * Math.sin(angle);
  drawSatellite(satX, satY, angle + Math.PI / 2);
}

function updateUI(r, params) {
  document.getElementById("v-h").innerText = `${(r - R_earth).toFixed(0)} km`;
  document.getElementById("v-v").innerText = `${params.v.toFixed(2)} km/s`;
  document.getElementById("v-r").innerText = `${r.toFixed(0)} km`;

  const smoothAcc = smoothData(
    (params.acc * 1000).toFixed(4),
    accSmoothCache,
    SMOOTH_WINDOW,
  );
  document.getElementById("v-acc").innerText = `${smoothAcc} m/s²`;
  document.getElementById("v-w").innerText = `${params.w.toFixed(6)} rad/s`;
  document.getElementById("v-t").innerText =
    `${(params.t / 60).toFixed(1)} min`;

  document.getElementById("status").innerText =
    state === "INNER"
      ? "🟢 初始圆轨道"
      : state === "TRANSFER"
        ? "🟡 变轨转移中..."
        : "🔵 目标圆轨道";
}

function triggerThrust() {
  thrustEffect.active = true;
  setTimeout(() => {
    thrustEffect.active = false;
  }, 800);
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const container = document.querySelector(".animation-container");
  canvas.width = container.clientWidth * dpr;
  canvas.height = container.clientHeight * dpr;
  canvas.style.width = `${container.clientWidth}px`;
  canvas.style.height = `${container.clientHeight}px`;
  ctx.scale(dpr, dpr);

  displayScale =
    Math.min(container.clientWidth, container.clientHeight) / (r2 * 2.5);
  Object.values(charts).forEach((chart) => chart.resize());
}

function mapSpeed(sliderVal) {
  const minSpeed = 1;
  const maxSpeed = 1500;
  return minSpeed + (maxSpeed - minSpeed) * (sliderVal / 100);
}

window.addEventListener("load", () => {
  initCharts();
  resize();
  window.addEventListener("resize", resize);

  const initialParams = getParams(r1);
  pushChartData(r1 - R_earth, initialParams);
  updateUI(r1, initialParams);

  document.getElementById("pauseBtn").onclick = function () {
    isPaused = !isPaused;
    this.innerText = isPaused ? "▶ 继续" : "⏸ 暂停";
  };

  document.getElementById("resetBtn").onclick = () => {
    state = "INNER";
    angle = Math.PI;
    chartData = { h: [], v: [], acc: [], w: [], t: [] };
    accSmoothCache = [];
    const params = getParams(r1);
    pushChartData(r1 - R_earth, params);
    updateUI(r1, params);
  };

  const speedSlider = document.getElementById("speed-slider");
  speedSlider.oninput = function () {
    speedMultiplier = mapSpeed(parseFloat(this.value));
    const displayVal =
      speedMultiplier >= 10
        ? Math.round(speedMultiplier)
        : speedMultiplier.toFixed(1);
    document.getElementById("speed-value").innerText = `${displayVal}×`;
  };
  speedSlider.value = 8.94;
  document.getElementById("speed-value").innerText = "135×";

  requestAnimationFrame(update);
});
