const canvas = document.getElementById("simulationCanvas");
const ctx = canvas.getContext("2d");

const G = 0.5;
let massRatio = 1;
let totalMassBase = 10000;
let baseDistance = 300;

const starA = {
  x: 0,
  y: 0,
  radius: 0,
  angle: 0,
  mass: 0,
  visualSize: 25,
};

const starB = {
  x: 0,
  y: 0,
  radius: 0,
  angle: Math.PI,
  mass: 0,
  visualSize: 25,
};

const trailA = [];
const trailB = [];
const maxTrailPoints = 200;

let showTrails = false;
let showDashedLines = true;
let showMassLabels = true;
let showDistLabels = true;

const centerOfMass = { x: 0, y: 0 };
let angularVelocity = 0;
let animationId = null;
let isAnimating = false;
const stars = [];

function resizeCanvas() {
  const parent = canvas.parentElement;
  canvas.width = parent.clientWidth;
  canvas.height = parent.clientHeight;
  resetSystem();
}

function initStars() {
  stars.length = 0;
  for (let i = 0; i < 120; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      size: Math.random() * 1.5 + 0.5,
      brightness: Math.random() * 0.6 + 0.2,
    });
  }
}

function resetSystem() {
  const totalMass = totalMassBase;
  const massA = (totalMass * massRatio) / (1 + massRatio);
  const massB = totalMass / (1 + massRatio);

  starA.mass = massA;
  starB.mass = massB;

  const minDim = Math.min(canvas.width, canvas.height);
  const separation = (baseDistance * minDim) / 800;

  starA.radius = (separation * massB) / totalMass;
  starB.radius = (separation * massA) / totalMass;

  angularVelocity =
    Math.sqrt((G * totalMass) / Math.pow(Math.max(separation, 1), 3)) * 0.1;

  starA.angle = 0;
  starB.angle = Math.PI;
  centerOfMass.x = canvas.width / 2;
  centerOfMass.y = canvas.height / 2;
  updatePositions();

  const minSize = 10;
  const maxSize = 34;
  const sizeA =
    minSize + (maxSize - minSize) * Math.sqrt(massA / totalMassBase);
  const sizeB =
    minSize + (maxSize - minSize) * Math.sqrt(massB / totalMassBase);
  starA.visualSize = Math.min(maxSize, Math.max(minSize, sizeA));
  starB.visualSize = Math.min(maxSize, Math.max(minSize, sizeB));

  trailA.length = 0;
  trailB.length = 0;

  initStars();
  drawFrame();
}

function updatePositions() {
  starA.x = centerOfMass.x + starA.radius * Math.cos(starA.angle);
  starA.y = centerOfMass.y + starA.radius * Math.sin(starA.angle);
  starB.x = centerOfMass.x + starB.radius * Math.cos(starB.angle);
  starB.y = centerOfMass.y + starB.radius * Math.sin(starB.angle);
}

function drawStars() {
  ctx.fillStyle = "#000011";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  stars.forEach((star) => {
    ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawOrbitCircles() {
  if (!showTrails) return;

  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.arc(centerOfMass.x, centerOfMass.y, starA.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerOfMass.x, centerOfMass.y, starB.radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
}

function drawTrails() {
  if (!showTrails) return;

  ctx.lineWidth = 2;
  ctx.setLineDash([]);

  if (trailA.length > 1) {
    ctx.strokeStyle = "rgba(255, 100, 100, 0.6)";
    ctx.beginPath();
    ctx.moveTo(trailA[0].x, trailA[0].y);
    for (let i = 1; i < trailA.length; i++) {
      ctx.lineTo(trailA[i].x, trailA[i].y);
    }
    ctx.stroke();
  }

  if (trailB.length > 1) {
    ctx.strokeStyle = "rgba(100, 150, 255, 0.6)";
    ctx.beginPath();
    ctx.moveTo(trailB[0].x, trailB[0].y);
    for (let i = 1; i < trailB.length; i++) {
      ctx.lineTo(trailB[i].x, trailB[i].y);
    }
    ctx.stroke();
  }
}

function drawWhiteDashedLines() {
  if (!showDashedLines) return;

  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);

  ctx.beginPath();
  ctx.moveTo(starA.x, starA.y);
  ctx.lineTo(centerOfMass.x, centerOfMass.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(centerOfMass.x, centerOfMass.y);
  ctx.lineTo(starB.x, starB.y);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(starA.x, starA.y);
  ctx.lineTo(starB.x, starB.y);
  ctx.stroke();

  ctx.restore();
}

function drawLabels() {
  if (!showMassLabels && !showDistLabels) return;

  ctx.save();
  ctx.font = 'bold 18px "Arial", "Microsoft YaHei", sans-serif';
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;
  ctx.lineWidth = 3;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  function drawOutlinedText(text, x, y) {
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }

  if (showMassLabels) {
    const angleA = Math.atan2(
      starA.y - centerOfMass.y,
      starA.x - centerOfMass.x,
    );
    const offsetA = starA.visualSize + 18;
    const xA = starA.x + Math.cos(angleA) * offsetA;
    const yA = starA.y + Math.sin(angleA) * offsetA;

    const angleB = Math.atan2(
      starB.y - centerOfMass.y,
      starB.x - centerOfMass.x,
    );
    const offsetB = starB.visualSize + 18;
    const xB = starB.x + Math.cos(angleB) * offsetB;
    const yB = starB.y + Math.sin(angleB) * offsetB;

    ctx.fillStyle = "#ffaaaa";
    ctx.strokeStyle = "#440000";
    drawOutlinedText(`m₁=${starA.mass.toFixed(0)}`, xA, yA);

    ctx.fillStyle = "#aaaaff";
    ctx.strokeStyle = "#000044";
    drawOutlinedText(`m₂=${starB.mass.toFixed(0)}`, xB, yB);
  }

  if (showDistLabels) {
    const midAx = (starA.x + centerOfMass.x) / 2;
    const midAy = (starA.y + centerOfMass.y) / 2;
    const normAx = -(starA.y - centerOfMass.y) * 0.15;
    const normAy = (starA.x - centerOfMass.x) * 0.15;

    const midBx = (starB.x + centerOfMass.x) / 2;
    const midBy = (starB.y + centerOfMass.y) / 2;
    const normBx = -(starB.y - centerOfMass.y) * 0.15;
    const normBy = (starB.x - centerOfMass.x) * 0.15;

    ctx.fillStyle = "#ffffaa";
    ctx.strokeStyle = "#444400";
    drawOutlinedText(
      `r₁=${starA.radius.toFixed(0)}`,
      midAx + normAx,
      midAy + normAy,
    );

    ctx.fillStyle = "#aaffaa";
    ctx.strokeStyle = "#004400";
    drawOutlinedText(
      `r₂=${starB.radius.toFixed(0)}`,
      midBx + normBx,
      midBy + normBy,
    );
  }

  ctx.restore();
}

function drawStarsAndCenter() {
  const comGrad = ctx.createRadialGradient(
    centerOfMass.x,
    centerOfMass.y,
    0,
    centerOfMass.x,
    centerOfMass.y,
    12,
  );
  comGrad.addColorStop(0, "#ffffaa");
  comGrad.addColorStop(1, "#ffaa00");
  ctx.fillStyle = comGrad;
  ctx.beginPath();
  ctx.arc(centerOfMass.x, centerOfMass.y, 6, 0, Math.PI * 2);
  ctx.fill();

  const gradA = ctx.createRadialGradient(
    starA.x,
    starA.y,
    0,
    starA.x,
    starA.y,
    starA.visualSize * 1.2,
  );
  gradA.addColorStop(0, "#ffffff");
  gradA.addColorStop(0.4, "#ff5252");
  gradA.addColorStop(1, "#b71c1c");
  ctx.fillStyle = gradA;
  ctx.beginPath();
  ctx.arc(starA.x, starA.y, starA.visualSize, 0, Math.PI * 2);
  ctx.fill();

  const gradB = ctx.createRadialGradient(
    starB.x,
    starB.y,
    0,
    starB.x,
    starB.y,
    starB.visualSize * 1.2,
  );
  gradB.addColorStop(0, "#ffffff");
  gradB.addColorStop(0.4, "#448aff");
  gradB.addColorStop(1, "#0d47a1");
  ctx.fillStyle = gradB;
  ctx.beginPath();
  ctx.arc(starB.x, starB.y, starB.visualSize, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrame() {
  drawStars();
  drawWhiteDashedLines();
  drawOrbitCircles();
  drawTrails();
  drawStarsAndCenter();
  drawLabels();
}

function updatePhysics() {
  starA.angle += angularVelocity;
  starB.angle += angularVelocity;

  if (starA.angle > Math.PI * 2) starA.angle -= Math.PI * 2;
  if (starB.angle > Math.PI * 2) starB.angle -= Math.PI * 2;

  updatePositions();

  trailA.push({ x: starA.x, y: starA.y });
  trailB.push({ x: starB.x, y: starB.y });
  if (trailA.length > maxTrailPoints) trailA.shift();
  if (trailB.length > maxTrailPoints) trailB.shift();
}

function animate() {
  if (!isAnimating) return;
  updatePhysics();
  drawFrame();
  animationId = requestAnimationFrame(animate);
}

function startAnimation() {
  if (!isAnimating) {
    isAnimating = true;
    animate();
  }
}

function pauseAnimation() {
  isAnimating = false;
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

function resetAnimation() {
  pauseAnimation();
  resetSystem();
}

function init() {
  resizeCanvas();

  const ratioSlider = document.getElementById("massRatioSlider");
  const ratioDisplay = document.getElementById("ratioDisplay");
  ratioSlider.addEventListener("input", function () {
    massRatio = parseFloat(this.value);
    ratioDisplay.textContent =
      massRatio >= 1
        ? `${massRatio.toFixed(1)}:1`
        : `1:${(1 / massRatio).toFixed(1)}`;
    resetSystem();
  });

  const massSlider = document.getElementById("totalMassSlider");
  const massDisplay = document.getElementById("massDisplay");
  massSlider.addEventListener("input", function () {
    totalMassBase = parseFloat(this.value);
    massDisplay.textContent = totalMassBase;
    resetSystem();
  });

  const distSlider = document.getElementById("distanceSlider");
  const distDisplay = document.getElementById("distanceDisplay");
  distSlider.addEventListener("input", function () {
    baseDistance = parseFloat(this.value);
    distDisplay.textContent = baseDistance;
    resetSystem();
  });

  document
    .getElementById("trailToggle")
    .addEventListener("change", function () {
      showTrails = this.checked;
    });

  document
    .getElementById("showDashedLines")
    .addEventListener("change", function () {
      showDashedLines = this.checked;
    });

  document
    .getElementById("showMassLabels")
    .addEventListener("change", function () {
      showMassLabels = this.checked;
    });

  document
    .getElementById("showDistLabels")
    .addEventListener("change", function () {
      showDistLabels = this.checked;
    });

  document.getElementById("startBtn").addEventListener("click", startAnimation);
  document.getElementById("pauseBtn").addEventListener("click", pauseAnimation);
  document.getElementById("resetBtn").addEventListener("click", resetAnimation);

  resetSystem();
  startAnimation();
}

window.addEventListener("load", init);
window.addEventListener("resize", resizeCanvas);
