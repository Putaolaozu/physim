// domain check removed for authorized deployment
const svg = document.getElementById("simulation");
const driveRadiusSlider = document.getElementById("driveRadius");
const drivenRadiusSlider = document.getElementById("drivenRadius");
const speedSlider = document.getElementById("speed");
const toggleButton = document.getElementById("toggleAnimation");
const driveRadiusValue = document.getElementById("driveRadiusValue");
const drivenRadiusValue = document.getElementById("drivenRadiusValue");
const speedValue = document.getElementById("speedValue");
const linearVelocityDrive = document.getElementById("linearVelocityDrive");
const linearVelocityDriven = document.getElementById("linearVelocityDriven");
const angularVelocityDrive = document.getElementById("angularVelocityDrive");
const angularVelocityDriven = document.getElementById("angularVelocityDriven");
const accelerationDrive = document.getElementById("accelerationDrive");
const accelerationDriven = document.getElementById("accelerationDriven");
let params = {
  driveRadius: 150,
  drivenRadius: 30,
  speed: 3,
  animationRunning: true,
  angle: 0,
  beltOffset: 0,
};
const driveWheel = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "circle",
);
const drivenWheel = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "circle",
);
const belt = document.createElementNS("http://www.w3.org/2000/svg", "path");
const driveMarker = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "circle",
);
const drivenMarker = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "circle",
);
const driveRadiusText = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "text",
);
const drivenRadiusText = document.createElementNS(
  "http://www.w3.org/2000/svg",
  "text",
);
function initSVG() {
  svg.innerHTML = "";
  driveWheel.setAttribute("cx", "200");
  driveWheel.setAttribute("cy", "200");
  driveWheel.setAttribute("r", params.driveRadius);
  driveWheel.setAttribute("fill", "#3498db");
  driveWheel.setAttribute("stroke", "#2c3e50");
  driveWheel.setAttribute("stroke-width", "2");
  svg.appendChild(driveWheel);
  drivenWheel.setAttribute("cx", "600");
  drivenWheel.setAttribute("cy", "200");
  drivenWheel.setAttribute("r", params.drivenRadius);
  drivenWheel.setAttribute("fill", "#e74c3c");
  drivenWheel.setAttribute("stroke", "#2c3e50");
  drivenWheel.setAttribute("stroke-width", "2");
  svg.appendChild(drivenWheel);
  belt.setAttribute("d", calculateBeltPath());
  belt.setAttribute("fill", "none");
  belt.setAttribute("stroke", "#7f8c8d");
  belt.setAttribute("stroke-width", "5");
  belt.setAttribute("stroke-dasharray", "5,5");
  svg.appendChild(belt);
  driveMarker.setAttribute("cx", String(200 + params.driveRadius));
  driveMarker.setAttribute("cy", "200");
  driveMarker.setAttribute("r", "5");
  driveMarker.setAttribute("fill", "#f1c40f");
  driveMarker.setAttribute("stroke", "#000");
  driveMarker.setAttribute("stroke-width", "1");
  svg.appendChild(driveMarker);
  drivenMarker.setAttribute("cx", String(600 + params.drivenRadius));
  drivenMarker.setAttribute("cy", "200");
  drivenMarker.setAttribute("r", "5");
  drivenMarker.setAttribute("fill", "#f1c40f");
  drivenMarker.setAttribute("stroke", "#000");
  drivenMarker.setAttribute("stroke-width", "1");
  svg.appendChild(drivenMarker);
  driveRadiusText.setAttribute("x", "200");
  driveRadiusText.setAttribute("y", "200");
  driveRadiusText.setAttribute("text-anchor", "middle");
  driveRadiusText.setAttribute("fill", "#2c3e50");
  driveRadiusText.setAttribute("font-size", "14");
  driveRadiusText.textContent = `R1`;
  svg.appendChild(driveRadiusText);
  drivenRadiusText.setAttribute("x", "600");
  drivenRadiusText.setAttribute("y", "200");
  drivenRadiusText.setAttribute("text-anchor", "middle");
  drivenRadiusText.setAttribute("fill", "#2c3e50");
  drivenRadiusText.setAttribute("font-size", "14");
  drivenRadiusText.textContent = `R2`;
  svg.appendChild(drivenRadiusText);
}
function calculateBeltPath() {
  const driveCenterX = 200;
  const driveCenterY = 200;
  const drivenCenterX = 600;
  const drivenCenterY = 200;
  const driveRadius = params.driveRadius;
  const drivenRadius = params.drivenRadius;
  const distance = drivenCenterX - driveCenterX;
  const angle = Math.atan2(Math.abs(drivenRadius - driveRadius), distance);
  let driveStartX, driveStartY, driveEndX, driveEndY;
  let drivenStartX, drivenStartY, drivenEndX, drivenEndY;
  if (driveRadius > drivenRadius) {
    driveStartX = driveCenterX + driveRadius * Math.cos(Math.PI / 2 - angle);
    driveStartY = driveCenterY - driveRadius * Math.sin(Math.PI / 2 - angle);
    drivenStartX = drivenCenterX + drivenRadius * Math.cos(Math.PI / 2 - angle);
    drivenStartY = drivenCenterY - drivenRadius * Math.sin(Math.PI / 2 - angle);
    driveEndX = driveCenterX + driveRadius * Math.cos(Math.PI / 2 - angle);
    driveEndY = driveCenterY + driveRadius * Math.sin(Math.PI / 2 + angle);
    drivenEndX = drivenCenterX + drivenRadius * Math.cos(Math.PI / 2 - angle);
    drivenEndY = drivenCenterY + drivenRadius * Math.sin(Math.PI / 2 + angle);
    return `M ${driveStartX} ${driveStartY} 
L ${drivenStartX} ${drivenStartY} 
A ${drivenRadius} ${drivenRadius} 1 0 1 ${drivenEndX} ${drivenEndY} 
L ${driveEndX} ${driveEndY} 
A ${driveRadius} ${driveRadius} 0 1 1 ${driveStartX} ${driveStartY}`;
  } else {
    driveStartX = driveCenterX - driveRadius * Math.cos(Math.PI / 2 - angle);
    driveStartY = driveCenterY - driveRadius * Math.sin(Math.PI / 2 - angle);
    drivenStartX = drivenCenterX + drivenRadius * Math.cos(Math.PI / 2 + angle);
    drivenStartY = drivenCenterY - drivenRadius * Math.sin(Math.PI / 2 - angle);
    driveEndX = driveCenterX - driveRadius * Math.cos(Math.PI / 2 - angle);
    driveEndY = driveCenterY + driveRadius * Math.sin(Math.PI / 2 + angle);
    drivenEndX = drivenCenterX - drivenRadius * Math.cos(Math.PI / 2 - angle);
    drivenEndY = drivenCenterY + drivenRadius * Math.sin(Math.PI / 2 + angle);
    return `M ${driveStartX} ${driveStartY} 
L ${drivenStartX} ${drivenStartY} 
A ${drivenRadius} ${drivenRadius} 0 1 1 ${drivenEndX} ${drivenEndY} 
L ${driveEndX} ${driveEndY} 
A ${driveRadius} ${driveRadius} 0 0 1 ${driveStartX} ${driveStartY}`;
  }
}
function updatePhysicsData() {
  const angularVelocity = (params.speed * 2 * Math.PI) / 60;
  const linearVelocity = angularVelocity * (params.driveRadius / 100);
  const angularVelocityn = linearVelocity / (params.drivenRadius / 100);
  const acceleration = Math.pow(linearVelocity, 2) / (params.driveRadius / 100);
  const accelerationn =
    Math.pow(linearVelocity, 2) / (params.drivenRadius / 100);
  linearVelocityDrive.textContent = linearVelocity.toFixed(2) + " m/s";
  linearVelocityDriven.textContent = linearVelocity.toFixed(2) + " m/s";
  angularVelocityDrive.textContent = angularVelocity.toFixed(2) + " rad/s";
  angularVelocityDriven.textContent = angularVelocityn.toFixed(2) + " rad/s";
  accelerationDrive.textContent = acceleration.toFixed(2) + " m/s²";
  accelerationDriven.textContent = accelerationn.toFixed(2) + " m/s²";
}
function animate() {
  if (!params.animationRunning) return;
  const deltaTime = 1 / 60;
  const linearVelocity =
    ((params.speed * 2 * Math.PI) / 60) * (params.driveRadius / 100);
  const beltMoveDistance = linearVelocity * 100 * deltaTime;
  params.beltOffset -= beltMoveDistance;
  if (params.beltOffset < 0) {
    params.beltOffset += 10;
  }
  belt.setAttribute("stroke-dashoffset", params.beltOffset);
  const angularStep = (linearVelocity / (params.driveRadius / 100)) * deltaTime;
  params.angle += (angularStep * 180) / Math.PI;
  const driveX =
    200 + params.driveRadius * Math.cos((params.angle * Math.PI) / 180);
  const driveY =
    200 + params.driveRadius * Math.sin((params.angle * Math.PI) / 180);
  driveMarker.setAttribute("cx", driveX);
  driveMarker.setAttribute("cy", driveY);
  const drivenAngle = params.angle * (params.driveRadius / params.drivenRadius);
  const drivenX =
    600 + params.drivenRadius * Math.cos((drivenAngle * Math.PI) / 180);
  const drivenY =
    200 + params.drivenRadius * Math.sin((drivenAngle * Math.PI) / 180);
  drivenMarker.setAttribute("cx", drivenX);
  drivenMarker.setAttribute("cy", drivenY);
  requestAnimationFrame(animate);
}
driveRadiusSlider.addEventListener("input", function () {
  params.driveRadius = parseInt(this.value);
  driveRadiusValue.textContent = params.driveRadius + " cm";
  initSVG();
  updatePhysicsData();
});
drivenRadiusSlider.addEventListener("input", function () {
  params.drivenRadius = parseInt(this.value);
  drivenRadiusValue.textContent = params.drivenRadius + " cm";
  initSVG();
  updatePhysicsData();
});
speedSlider.addEventListener("input", function () {
  params.speed = parseInt(this.value);
  speedValue.textContent = params.speed + " rpm";
  updatePhysicsData();
});
toggleButton.addEventListener("click", function () {
  params.animationRunning = !params.animationRunning;
  if (params.animationRunning) {
    animate();
  }
});
window.addEventListener("load", function () {
  initSVG();
  updatePhysicsData();
  animate();
  window.addEventListener("resize", function () {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
  });
});
