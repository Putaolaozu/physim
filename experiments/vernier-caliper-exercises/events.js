// Bind the page's former HTML event attributes.
document.querySelector('[data-physim-events="e1"]').addEventListener("change", function (event) {
  const result = (function (event) {
resetStage()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e2"]').addEventListener("click", function (event) {
  const result = (function (event) {
startQuiz()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e3"]').addEventListener("click", function (event) {
  const result = (function (event) {
toggleReadingDisplay()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e4"]').addEventListener("click", function (event) {
  const result = (function (event) {
submitAnswer()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
document.querySelector('[data-physim-events="e5"]').addEventListener("change", function (event) {
  const result = (function (event) {
mmtopx()
  }).call(this, event);
  if (result === false) event.preventDefault();
});
