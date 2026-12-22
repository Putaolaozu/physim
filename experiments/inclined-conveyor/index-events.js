// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("input", function (event) {
  const result = (function (event) {
document.getElementById('playbackRateValue').textContent = parseFloat(this.value).toFixed(2) + 'x'
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
startSim()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
resetSim()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
