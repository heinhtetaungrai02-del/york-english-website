/* Page script for app.html (moved out of the page so the security policy can block inline scripts). */
(function () {
  const ua = navigator.userAgent;
  const os = /Android/.test(ua) ? "android" : /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? "ios" : "";
  const mine = os && document.querySelector('.app-step[data-os="' + os + '"]');
  if (mine) { mine.classList.add("is-yours"); mine.parentNode.prepend(mine); }
})();
