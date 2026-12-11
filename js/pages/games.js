/* =========================================================
   YORK ENGLISH — York Games page (games.html)
   Draws a few York Quiz Live animal avatars (js/quiz-avatars.js)
   in the class-screen picture.
   ========================================================= */
(function () {
  "use strict";
  const list = document.querySelector("[data-pals]");
  const P = window.YorkPals;
  if (!list || !P) return;
  const pals = [
    ["fox", "sky", "glasses"], ["panda", "coral", "hat"], ["owl", "mint", "none"],
    ["tiger", "lilac", "bow"], ["rabbit", "orange", "flower"], ["penguin", "sunny", "shades"],
  ];
  list.innerHTML = pals.map(([animal, bg, extra], i) =>
    `<li style="--i:${i}">${P.draw({ animal, bg, extra }, { size: 64, label: "" })}</li>`).join("");
})();
