// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("contextmenu", function (event) {
  const result = (function (event) {
event.preventDefault()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
