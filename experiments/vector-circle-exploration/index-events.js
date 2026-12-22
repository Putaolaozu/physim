// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
playAudio(0)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
playAudio(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
playAudio(2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
