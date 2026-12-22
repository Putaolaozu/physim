// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvas')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvasURp')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvasI')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvasP')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvasPRp')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleGraph('graphCanvasPTotal')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
