// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
togglePanel()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateModel()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateModel()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateModel()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateVisibility()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
