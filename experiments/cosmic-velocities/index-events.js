// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
setCircularSpeed()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
launch()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
resetSim()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
clearAllTrails()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
