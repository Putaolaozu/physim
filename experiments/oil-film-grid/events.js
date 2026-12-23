// Bind the page's former HTML event attributes.
document
  .querySelector('[data-physim-events="e1"]')
  .addEventListener("contextmenu", function (event) {
    const result = function (event) {
      return false;
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e1"]')
  .addEventListener("dragstart", function (event) {
    const result = function (event) {
      return false;
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
document
  .querySelector('[data-physim-events="e1"]')
  .addEventListener("selectstart", function (event) {
    const result = function (event) {
      return false;
    }.call(this, event);
    if (result === false) event.preventDefault();
  });
