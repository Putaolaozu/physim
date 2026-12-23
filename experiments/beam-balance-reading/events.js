// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("change", function (event) {
  const result = (function (event) {
initScale()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("change", function (event) {
  const result = (function (event) {
initScale()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
moveNut('L', -1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
moveNut('L', 1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
moveNut('R', -1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
moveNut('R', 1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e7"]').addEventListener("click", function (event) {
  const result = (function (event) {
autoZero()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e8"]').addEventListener("click", function (event) {
  const result = (function (event) {
tryGenerateProblem()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e9"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(100)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e10"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(50)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e11"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(20)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e12"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(10)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e13"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(5)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e14"]').addEventListener("click", function (event) {
  const result = (function (event) {
addWeight(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e15"]').addEventListener("click", function (event) {
  const result = (function (event) {
submitAnswer()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
