document.addEventListener("DOMContentLoaded", () => {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  if (location.hash) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  window.scrollTo(0, 0);

  if (window.KavronPageLoader) window.KavronPageLoader.init();
  if (window.KavronI18n) window.KavronI18n.init();
  if (window.KavronHeader) window.KavronHeader.init();
  if (window.KavronRibbons) window.KavronRibbons.init();
  if (window.KavronCodeAnim) window.KavronCodeAnim.init();
  if (window.KavronScrollReveal) window.KavronScrollReveal.init();
  if (window.KavronProjects) window.KavronProjects.init();
  if (window.KavronContact) window.KavronContact.init();
  if (window.KavronFAQ) window.KavronFAQ.init();

  /* ============================================================
     TECH MARQUEE — clone list барои беохир
     ============================================================ */
  const track = document.getElementById("tech-track");
  const list = document.getElementById("tech-list");
  if (track && list) {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.matchMedia("(pointer: coarse)").matches;
    const totalCopies = (reduced || isMobile) ? 2 : 4;
    for (let i = 1; i < totalCopies; i++) {
      const clone = list.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.removeAttribute("id");
      track.appendChild(clone);
    }
  }

  /* ============================================================
     PAUSE MARQUEE — вақте Hero аз экран берун аст
     ============================================================ */
  const heroSection = document.getElementById("home");
  const marqueeTracks = document.querySelectorAll(".tech-marquee-track");
  if (heroSection && marqueeTracks.length && "IntersectionObserver" in window) {
    const marqueeObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const state = entry.isIntersecting ? "running" : "paused";
          marqueeTracks.forEach((t) => { t.style.animationPlayState = state; });
        });
      },
      { threshold: 0.05 }
    );
    marqueeObserver.observe(heroSection);
  }
  document.addEventListener("visibilitychange", () => {
    const state = document.hidden ? "paused" : "running";
    marqueeTracks.forEach((t) => { t.style.animationPlayState = state; });
  });

  /* ============================================================
     SAFETY — агар page-loader кор накунад, body кушода шавад
     ============================================================ */
  setTimeout(() => {
    if (document.body.classList.contains("page-loading")) {
      document.body.classList.remove("page-loading");
      document.documentElement.style.overflow = "";
      const loader = document.getElementById("page-loader");
      if (loader) loader.remove();
    }
  }, 5000);
});