// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetBalls(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetBalls(3)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetBalls(6)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetBalls(10)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetBalls(15)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e6"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.toggleOrientation()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e7"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetGame()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e8"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.setTheme(0)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e9"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.setTheme(1)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e10"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.setTheme(2)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e11"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.setTheme(3)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e12"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.setTheme(4)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e13"]').addEventListener("input", function (event) {
  const result = (function (event) {
game.updateFriction(this.value)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e14"]').addEventListener("input", function (event) {
  const result = (function (event) {
game.updateRestitution(this.value)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e15"]').addEventListener("change", function (event) {
  const result = (function (event) {
game.toggleVectors(this.checked)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e16"]').addEventListener("change", function (event) {
  const result = (function (event) {
game.toggleTrace(this.checked)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e17"]').addEventListener("change", function (event) {
  const result = (function (event) {
game.toggleAimLine(this.checked)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e18"]').addEventListener("change", function (event) {
  const result = (function (event) {
game.toggleSound(this.checked)
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e19"]').addEventListener("click", function (event) {
  const result = (function (event) {
game.resetGame()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
