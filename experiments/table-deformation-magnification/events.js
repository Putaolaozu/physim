// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
playAnimation()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
