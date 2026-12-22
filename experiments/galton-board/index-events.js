// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
setMode('bulk')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
setMode('stream')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
handleStart()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
handleReset()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
