// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
togglePlay()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleLoop()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
resetAll()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
setSpd(0.25)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
setSpd(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
setSpd(2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e7"]').addEventListener("click", function (event) {
  const result = (function (event) {
setSpd(4)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e8"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleRec()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e9"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateParams()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e10"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateParams()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e11"]').addEventListener("input", function (event) {
  const result = (function (event) {
updateParams()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e12"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateParams()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e13"]').addEventListener("change", function (event) {
  const result = (function (event) {
updateParams()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e14"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleLayer(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e15"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleLayer(2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e16"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleLayer(3)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
