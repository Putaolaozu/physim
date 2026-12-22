// Preserve the page initializer used by the original experiment pages.
window.a7s = window.a7s || function () {
  (window.a7s.q = window.a7s.q || []).push(arguments);
};

document.addEventListener('DOMContentLoaded', () => {
  const fullscreenButton = document.getElementById('tp-fs-btn');
  if (!fullscreenButton) return;

  fullscreenButton.addEventListener('click', () => {
    const isFullscreen = document.fullscreenElement || document.webkitFullscreenElement;
    if (isFullscreen) {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document);
    } else {
      const enter = document.documentElement.requestFullscreen ||
        document.documentElement.webkitRequestFullscreen;
      if (enter) enter.call(document.documentElement);
    }
  });
});
