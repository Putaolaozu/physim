const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const ratioSlider = document.getElementById("massRatio");
const ratioVal = document.getElementById("ratioVal");

const W = canvas.width;
const H = canvas.height;
const orbitRadius = 180; // 两星间距（像素）
const centerX = W / 2;
const centerY = H / 2;

let angle = 0;

function draw(massRatio) {
  ctx.clearRect(0, 0, W, H);

  // 质心分拆：m1 / m2 = massRatio，令 m2 = 1，则 m1 = massRatio
  const m1 = massRatio;
  const m2 = 1;
  const totalMass = m1 + m2;

  // 到质心的距离与质量成反比：r1 / r2 = m2 / m1
  const r1 = (orbitRadius * m2) / totalMass;
  const r2 = (orbitRadius * m1) / totalMass;

  // 两颗星的当前坐标
  const x1 = centerX + r1 * Math.cos(angle);
  const y1 = centerY + r1 * Math.sin(angle);
  const x2 = centerX - r2 * Math.cos(angle);
  const y2 = centerY - r2 * Math.sin(angle);

  // 轨道圆环
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(centerX, centerY, r1, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(centerX, centerY, r2, 0, Math.PI * 2);
  ctx.stroke();

  // 两星连线
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  // 星体 M1（橙色）
  ctx.beginPath();
  ctx.fillStyle = "orange";
  ctx.shadowColor = "orange";
  ctx.shadowBlur = 18;
  ctx.arc(x1, y1, 14, 0, Math.PI * 2);
  ctx.fill();

  // 星体 M2（天蓝色）
  ctx.beginPath();
  ctx.fillStyle = "deepskyblue";
  ctx.shadowColor = "deepskyblue";
  ctx.shadowBlur = 18;
  ctx.arc(x2, y2, 12, 0, Math.PI * 2);
  ctx.fill();

  // 共同质心标记
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.fillStyle = "#fff";
  ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
  ctx.fill();
}

function animate() {
  const ratio = parseFloat(ratioSlider.value);
  ratioVal.textContent = ratio.toFixed(1);

  draw(ratio);
  angle += 0.01;
  requestAnimationFrame(animate);
}

ratioSlider.oninput = () => {
  ratioVal.textContent = ratioSlider.value;
};

animate();
