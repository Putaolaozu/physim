// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleRotation()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleFieldLines()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleAxes()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleMagnet()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleDeclination()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleMagneticAxis()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e7"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleInfiniteLines()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e8"]').addEventListener("click", function (event) {
  const result = (function (event) {
togglePlaneView()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e9"]').addEventListener("click", function (event) {
  const result = (function (event) {
resetView()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e10"]').addEventListener("click", function (event) {
  const result = (function (event) {
changeView('north')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e11"]').addEventListener("click", function (event) {
  const result = (function (event) {
changeView('south')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e12"]').addEventListener("click", function (event) {
  const result = (function (event) {
changeView('equator')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e13"]').addEventListener("click", function (event) {
  const result = (function (event) {
changeView('side')
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e14"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateLineCount()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e15"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateFieldStrength()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
