// domain check removed for authorized deployment
let scale = 1;
function zoomIn() {
if (scale < 20) {
scale += 0.1;
applyScale();
}
}
function zoomNo() {
scale = 1;
applyScale();
}
function zoomOut() {
if (scale > 0.3) {
scale -= 0.1;
applyScale();
}
}
function applyScale() {
const container = document.getElementById('caliper');
container.style.transform = `scale(${scale})`;
container.style.transformOrigin = 'top left';
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zoom-in').addEventListener('click', zoomIn);
  document.getElementById('zoom-reset').addEventListener('click', zoomNo);
  document.getElementById('zoom-out').addEventListener('click', zoomOut);

const caliper = document.getElementById('caliper');
const divisionSelector = document.getElementById('divisionSelector');
const randomBtn = document.getElementById('randomBtn');
const showReadingBtn = document.getElementById('showReadingBtn');
const mainScaleValue = document.getElementById('mainScaleValue');
const vernierScaleValue = document.getElementById('vernierScaleValue');
const totalReadingValue = document.getElementById('totalReadingValue');
const resultDisplay = document.getElementById('resultDisplay');
const positionSlider = document.getElementById('positionSlider');
const precisionNote = document.getElementById('precisionNote');
const PIXELS_PER_MM = 5; 
const MAIN_SCALE_LENGTH = 150; 
const MAIN_SCALE_START = 30; 
const JAW_HEIGHT = 105; 
let currentDivision = 10;
let vernierPosition = 55; 
let isDragging = false;
const divisionsConfig = {
10: { name: "10分度", vernierLength: 9, precision: 0.1, decimals: 1 },
20: { name: "20分度", vernierLength: 19, precision: 0.05, decimals: 2 },
50: { name: "50分度", vernierLength: 49, precision: 0.02, decimals: 2 }
};
function init() {
createCaliperStructure();
createMainScale();
updateDivision();
updateSliderRange();
updatePrecisionNote();
divisionSelector.addEventListener('change', () => {
currentDivision = parseInt(divisionSelector.value);
updateDivision();
updateSliderRange();
updateReadingDisplay();
updatePrecisionNote();
});
randomBtn.addEventListener('click', generateRandomPosition);
showReadingBtn.addEventListener('click', showReadingResult);
document.addEventListener('mousedown', startDrag);
document.addEventListener('mousemove', drag);
document.addEventListener('mouseup', endDrag);
document.addEventListener('touchstart', startDragTouch);
document.addEventListener('touchmove', dragTouch);
document.addEventListener('touchend', endDrag);
positionSlider.addEventListener('input', () => {
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength;
vernierPosition = (positionSlider.value / 100) * maxPosition;
updateVernierPosition();
});
}
function createCaliperStructure() {
caliper.innerHTML = `
<div class="main-scale" id="mainScale"></div>
<div class="vernier-scale" id="vernierScale"></div>
`;
}
function createMainScale() {
const mainScale = document.getElementById('mainScale');
mainScale.innerHTML = '';
for (let mm = 0; mm <= MAIN_SCALE_LENGTH; mm++) {
const pos = mm * PIXELS_PER_MM;
const isMidTick = mm % 5 === 0;
const isMajorTick = mm % 10 === 0;
if (mm % 1 === 0) {
const tick = document.createElement('div');
tick.className = `tick main-tick ${isMajorTick ? 'major' : isMidTick ? 'mid' : ''}`;
tick.style.left = `${pos}px`;
mainScale.appendChild(tick);
if (isMajorTick) {
const label = document.createElement('div');
label.className = 'tick-label main-tick-label';
label.textContent = mm / 10; 
label.style.left = `${pos}px`;
mainScale.appendChild(label);
}
}
}
}
function updatePrecisionNote() {
const config = divisionsConfig[currentDivision];
precisionNote.textContent = `* 精度: ${config.precision}mm (${config.decimals}位小数)`;
}
function updateSliderRange() {
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength;
positionSlider.max = 100;
positionSlider.value = (vernierPosition / maxPosition) * 100;
}
function updateDivision() {
const config = divisionsConfig[currentDivision];
const vernierScale = document.getElementById('vernierScale');
// Tick marks are drawn below; no background image is required.
vernierScale.style.width = `${config.vernierLength * PIXELS_PER_MM}px`;
vernierScale.innerHTML = '';
const tickCount = currentDivision;
for (let i = 0; i <= tickCount; i++) {
const pos = (i * (config.vernierLength / tickCount)) * PIXELS_PER_MM;
const isMajorTick = i % 5 === 0 || i === tickCount;
const tick = document.createElement('div');
tick.className = `tick vernier-tick ${isMajorTick ? 'major' : ''}`;
tick.style.left = `${pos}px`;
if (isMajorTick) {
const label = document.createElement('div');
label.className = 'tick-label vernier-tick-label';
label.textContent = i;
label.style.left = `${pos}px`;
vernierScale.appendChild(label);
}
vernierScale.appendChild(tick);
}
updateVernierPosition();
}
function updateVernierPosition() {
const vernierScale = document.getElementById('vernierScale');
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength;
vernierPosition = Math.max(0, Math.min(maxPosition, vernierPosition));
vernierScale.style.left = `${MAIN_SCALE_START + vernierPosition * PIXELS_PER_MM}px`;
const sliderValue = (vernierPosition / maxPosition) * 100;
positionSlider.value = sliderValue;
updateReadingDisplay();
}
function updateReadingDisplay() {
mainScaleValue.textContent = "--";
vernierScaleValue.textContent = "--";
totalReadingValue.textContent = "--";
}
function showReadingResult() {
const config = divisionsConfig[currentDivision];
const mainReading = Math.floor(vernierPosition);
const fractionalPosition = vernierPosition - mainReading;
const n = Math.round(fractionalPosition / config.precision);
const vernierReading = n * config.precision;
const totalReading = mainReading + vernierReading;
const decimal = config.decimals;
mainScaleValue.textContent = mainReading;
vernierScaleValue.textContent = vernierReading.toFixed(decimal);
totalReadingValue.textContent = totalReading.toFixed(decimal);
let explanation = `<div style="margin:12px 0;">`;
explanation += `<p>游标卡尺精度：${config.precision}mm(${config.decimals}位小数)</p>`;
explanation += `<p>主尺读数：${mainReading}mm（游标尺0刻度线在主尺上的位置）</p>`;
explanation += `<p>游标尺读数：第<span style="color:#e53935;font-weight:bold;">${n}</span>条刻度线与主尺对齐</p>`;
explanation += `<p>计算过程：${n} × ${config.precision}mm = ${vernierReading.toFixed(decimal)}mm</p>`;
explanation += `<p style="font-size:1.25rem;margin-top:12px;"><strong>最终读数：${mainReading} + ${vernierReading.toFixed(decimal)} = <span style="color:#1976d2;font-weight:bold;">${totalReading.toFixed(decimal)}mm</span></strong></p>`;
explanation += `</div>`;
resultDisplay.innerHTML = explanation;
}
function generateRandomPosition() {
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength - 1;
const randomMM = Math.floor(Math.random() * maxPosition) + 1;
const fractionalMin = 1 / currentDivision;
const fractionalMax = (currentDivision - 1) / currentDivision;
const randomFractional = fractionalMin + Math.random() * (fractionalMax - fractionalMin);
vernierPosition = randomMM + randomFractional;
updateVernierPosition();
resultDisplay.innerHTML = `<p style="color:#546e7a">已生成随机测量位置，请尝试读数后点击核对按钮检查结果。</p>`;
}
function startDrag(e) {
const vernierScale = document.getElementById('vernierScale');
if (e.target === vernierScale || vernierScale.contains(e.target)) {
isDragging = true;
vernierScale.style.cursor = 'grabbing';
}
}
function startDragTouch(e) {
if (e.touches.length > 0) {
const vernierScale = document.getElementById('vernierScale');
const touch = e.touches[0];
const target = document.elementFromPoint(touch.clientX, touch.clientY);
if (target === vernierScale || vernierScale.contains(target)) {
isDragging = true;
vernierScale.style.cursor = 'grabbing';
}
}
}
function drag(e) {
if (!isDragging) return;
const rect = caliper.getBoundingClientRect();
const x = e.clientX - rect.left;
const posMM = (x - MAIN_SCALE_START) / PIXELS_PER_MM;
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength;
vernierPosition = Math.max(0, Math.min(maxPosition, posMM));
updateVernierPosition();
}
function dragTouch(e) {
if (!isDragging || e.touches.length === 0) return;
const touch = e.touches[0];
const rect = caliper.getBoundingClientRect();
const x = touch.clientX - rect.left;
const posMM = (x - MAIN_SCALE_START) / PIXELS_PER_MM;
const config = divisionsConfig[currentDivision];
const maxPosition = MAIN_SCALE_LENGTH - config.vernierLength;
vernierPosition = Math.max(0, Math.min(maxPosition, posMM));
updateVernierPosition();
e.preventDefault(); 
}
function endDrag() {
isDragging = false;
const vernierScale = document.getElementById('vernierScale');
vernierScale.style.cursor = 'grab';
}
init();
});