(function () {
  "use strict";

  function initLightRibbons() {
    const svg = document.getElementById("light-ribbons");
    if (!svg) return;

    /* ============================================================
       Mobile — SVG ribbons-ро умуман кор накун
       (feGaussianBlur stdDeviation=20 вазнин аст барои телефон GPU)
       ============================================================ */
    const isMobile = window.matchMedia("(pointer: coarse), (max-width: 900px)").matches;
    if (isMobile) {
      svg.style.display = "none";
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      svg.querySelectorAll(".ribbon-path").forEach((el) => {
        el.style.animation = "none";
      });
      return;
    }

    const groups = svg.querySelectorAll(".ribbon-group");
    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    window.addEventListener(
      "mousemove",
      (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2 * 14;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2 * 10;
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    function tick() {
      currentX += (targetX - currentX) * 0.06;
      currentY += (targetY - currentY) * 0.06;

      groups.forEach((g, idx) => {
        const depth = (idx + 1) * 0.45;
        g.style.transform = `translate3d(${currentX * depth}px, ${currentY * depth}px, 0)`;
      });

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }
  }

  window.KavronRibbons = { init: initLightRibbons };
})();