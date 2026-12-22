(function () {
  "use strict";

  function initPageLoader() {
    const loader = document.getElementById("page-loader");
    if (!loader) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const MIN_DISPLAY = 700;
    const MAX_DISPLAY = 3000;
    const startTime = Date.now();
    let hidden = false;

    function hide() {
      if (hidden) return;
      hidden = true;

      const elapsed = Date.now() - startTime;
      const wait = Math.max(0, MIN_DISPLAY - elapsed);

      setTimeout(() => {
        loader.classList.add("is-hiding");

        setTimeout(() => {
          document.documentElement.style.overflow = "";
          document.body.classList.remove("page-loading");
        }, 300);

        setTimeout(() => {
          loader.remove();
        }, reduced ? 400 : 900);
      }, wait);
    }

    const waitFonts =
      document.fonts && document.fonts.ready
        ? document.fonts.ready
        : Promise.resolve();

    const waitLoad = new Promise((resolve) => {
      if (document.readyState === "complete") {
        resolve();
      } else {
        window.addEventListener("load", resolve, { once: true });
      }
    });

    Promise.all([waitFonts, waitLoad]).then(hide);
    setTimeout(hide, MAX_DISPLAY);
  }

  window.KavronPageLoader = { init: initPageLoader };
})();