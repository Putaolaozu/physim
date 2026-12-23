// domain check removed for authorized deployment

const svg = document.getElementById("main-svg");
const mGroup = document.getElementById("m-group");
const mBody = document.getElementById("m-body");
const particleLayer = document.getElementById("particle-layer");
const eyepiece = document.getElementById("eyepiece");
const angleVal = document.getElementById("angle-val");
const descText = document.getElementById("desc");
const togglePath = document.getElementById("toggle-path");

let currentAngleRad = 0;
let isDragging = false;

function setMicroscopeAngle(rad) {
  currentAngleRad = rad;
  let deg = (rad * 180) / Math.PI;
  mBody.setAttribute("transform", `translate(300, 250) rotate(${deg})`);
  angleVal.innerText = Math.abs(Math.round(deg));

  let d = Math.abs(Math.round(deg));
  if (d < 10) descText.innerText = "粒子计数率：极高";
  else if (d < 30) descText.innerText = "粒子计数率：高";
  else if (d < 90) descText.innerText = "粒子计数率：低 (少数偏转)";
  else descText.innerText = "粒子计数率：极低 (极少数反弹)";
}

function handleInteraction(e) {
  if (!isDragging) return;
  const rect = svg.getBoundingClientRect();
  const cx = rect.left + (rect.width / 2) * (600 / rect.width);
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;

  const svgPoint = svg.createSVGPoint();
  svgPoint.x = clientX;
  svgPoint.y = clientY;
  const transformedPoint = svgPoint.matrixTransform(
    svg.getScreenCTM().inverse(),
  );

  const dx = transformedPoint.x - 300;
  const dy = transformedPoint.y - 250;
  setMicroscopeAngle(Math.atan2(dy, dx));
}

mGroup.addEventListener("mousedown", () => {
  isDragging = true;
  mGroup.style.cursor = "grabbing";
});
window.addEventListener("mouseup", () => {
  isDragging = false;
  mGroup.style.cursor = "grab";
});
window.addEventListener("mousemove", handleInteraction);
mGroup.addEventListener("touchstart", (e) => {
  isDragging = true;
  e.preventDefault();
});
window.addEventListener("touchend", () => (isDragging = false));
window.addEventListener("touchmove", handleInteraction);

class Particle {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 100;
    this.y = 250 + (Math.random() - 0.5) * 8;
    this.speed = 5 + Math.random() * 2;
    this.angle = 0;
    this.hasScattered = false;
    this.opacity = 1;

    const r = Math.random();
    if (r > 0.96) {
      this.targetAngle =
        (Math.random() * 90 + 90) * (Math.random() > 0.5 ? 1 : -1);
    } else if (r > 0.85) {
      this.targetAngle =
        (Math.random() * 70 + 20) * (Math.random() > 0.5 ? 1 : -1);
    } else {
      this.targetAngle = (Math.random() - 0.5) * 5;
    }
    this.targetAngleRad = (this.targetAngle * Math.PI) / 180;

    if (!this.el) {
      this.el = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      this.el.setAttribute("r", "2.5");
      this.el.setAttribute("fill", "#f39c12");
      particleLayer.appendChild(this.el);
    }
    this.updateVisibility();
  }

  updateVisibility() {
    this.el.style.display = togglePath.checked ? "block" : "none";
  }

  update() {
    if (!this.hasScattered) {
      this.x += this.speed;
      if (this.x >= 300) {
        this.hasScattered = true;
        this.angle = this.targetAngleRad;
        this.checkHit();
      }
    } else {
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;
      this.opacity -= 0.015;
    }

    this.el.setAttribute("cx", this.x);
    this.el.setAttribute("cy", this.y);
    this.el.setAttribute("opacity", this.opacity);

    if (
      this.opacity <= 0 ||
      this.x < 0 ||
      this.x > 600 ||
      this.y < 0 ||
      this.y > 500
    ) {
      this.reset();
    }
  }

  checkHit() {
    let diff = Math.abs(this.angle - currentAngleRad);
    while (diff > Math.PI) diff = Math.abs(diff - 2 * Math.PI);

    if (diff < 0.12) {
      triggerFlash();
    }
  }
}

function triggerFlash() {
  const dot = document.createElement("div");
  dot.className = "scintillation";

  const angle = Math.random() * Math.PI * 2;
  const dist = Math.random() * 100;
  dot.style.left = 140 + Math.cos(angle) * dist + "px";
  dot.style.top = 140 + Math.sin(angle) * dist + "px";
  eyepiece.appendChild(dot);
  setTimeout(() => dot.remove(), 400);
}

const particles = Array.from({ length: 20 }, () => new Particle());

function loop() {
  particles.forEach((p) => {
    p.update();

    if (p.lastToggle !== togglePath.checked) {
      p.updateVisibility();
    }
    p.lastToggle = togglePath.checked;
  });
  requestAnimationFrame(loop);
}

setMicroscopeAngle(0);
loop();
