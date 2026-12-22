// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
initTape()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleRuler()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("change", function (event) {
  const result = (function (event) {
initTape()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateCalculations()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
adjustZoom(0.2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
adjustZoom(-0.2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e7"]').addEventListener("click", function (event) {
  const result = (function (event) {
resetView()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e8"]').addEventListener("click", function (event) {
  const result = (function (event) {
drawGraph()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e9"]').addEventListener("click", function (event) {
  const result = (function (event) {
showSlopeAnalysis()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
