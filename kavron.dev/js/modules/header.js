(function () {
  "use strict";

  function initHeader() {
    const header = document.getElementById("site-header");
    const menuToggle = document.getElementById("menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");
    const mobileClose = document.getElementById("mobile-close");
    const navLinks = document.querySelectorAll(".nav-link");
    const mobileLinks = document.querySelectorAll(".mobile-link");
    const nav = document.querySelector(".main-nav");
    const navList = document.querySelector(".nav-list");
    const bubble = document.querySelector(".nav-pill-indicator");

    /* ============================================================
       SCROLL — header background
       ============================================================ */
    const onScroll = () => {
      if (!header) return;
      header.style.background =
        window.scrollY > 16 ? "rgba(4, 7, 17, 0.94)" : "rgba(4, 7, 17, 0.78)";
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ============================================================
       MOBILE DRAWER
       ============================================================ */
    const backdrop = document.getElementById("mobile-backdrop");
    const mobileBrand = document.querySelector(".mobile-brand");

    const openMenu = () => {
      mobileMenu.classList.add("is-open");
      mobileMenu.setAttribute("aria-hidden", "false");
      menuToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (backdrop) backdrop.classList.add("is-open");
    };
    const closeMenu = () => {
      mobileMenu.classList.remove("is-open");
      mobileMenu.setAttribute("aria-hidden", "true");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (backdrop) backdrop.classList.remove("is-open");
    };

    if (menuToggle) menuToggle.addEventListener("click", openMenu);
    if (mobileClose) mobileClose.addEventListener("click", closeMenu);
    if (backdrop) backdrop.addEventListener("click", closeMenu);
    if (mobileBrand) mobileBrand.addEventListener("click", closeMenu);

    /* ============================================================
       STATE — sections ТАРТИБИ ДУРУСТ
       ============================================================ */
    const sections = ["home", "about", "services", "projects", "process", "faq", "contact"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    let clickedNav = null;
    let clickTimer = null;
    let scrollTimer = null;
    let resizeRaf = null;

    /* ============================================================
       BUBBLE — позиция ва ҳаракат
       ============================================================ */
    function positionBubble(link, animate) {
      if (!bubble || !nav || !link) return;

      const navRect = nav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();

      const x = linkRect.left - navRect.left - nav.clientLeft;
      const y = linkRect.top - navRect.top - nav.clientTop;

      if (!animate) bubble.classList.add("no-transition");

      bubble.style.transform = `translate(${x}px, ${y}px)`;
      bubble.style.width = `${linkRect.width}px`;
      bubble.style.height = `${linkRect.height}px`;

      if (!animate) {
        void bubble.offsetWidth;
        bubble.classList.remove("no-transition");
      }
    }

    function updateBubble(animate) {
      if (!navList) return;
      const active = navList.querySelector(".nav-link.is-active");
      positionBubble(active, animate);
    }

    /* ============================================================
       SET ACTIVE — пункти фаъол
       ============================================================ */
    function setActive(id, animate) {
      navLinks.forEach((link) => {
        link.classList.toggle("is-active", link.dataset.nav === id);
      });
      mobileLinks.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
      });
      if (animate !== false) {
        requestAnimationFrame(() => updateBubble(true));
      }
    }

    /* ============================================================
       CLOSEST SECTION — наздиктарин ба маркази экран
       ============================================================ */
    function getClosestSection() {
      const center = window.innerHeight / 2;
      let closest = null;
      let minDist = Infinity;

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        const sectionCenter = rect.top + rect.height / 2;
        const dist = Math.abs(sectionCenter - center);

        if (dist < minDist) {
          minDist = dist;
          closest = section.id;
        }
      });

      return closest;
    }

    function updateFromScroll() {
      const closestId = getClosestSection();
      if (closestId) setActive(closestId, true);
    }

    /* ============================================================
       LOCK — кушодани clickedNav
       ============================================================ */
    function releaseClickLock() {
      clickedNav = null;
      clearTimeout(clickTimer);
    }

    /* ============================================================
       NAV CLICK — lock + move bubble
       ============================================================ */
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        const id = link.dataset.nav;
        clickedNav = id;
        setActive(id, true);

        clearTimeout(clickTimer);
        clickTimer = setTimeout(releaseClickLock, 2000);
      });
    });

    /* ============================================================
       MOBILE LINK CLICK — close menu + lock
       ============================================================ */
    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        closeMenu();

        const href = link.getAttribute("href");
        if (href && href.startsWith("#")) {
          const id = href.slice(1);
          clickedNav = id;
          setActive(id, true);

          clearTimeout(clickTimer);
          clickTimer = setTimeout(releaseClickLock, 2000);
        }
      });
    });

    /* ============================================================
       MANUAL SCROLL — фавран кушодани lock
       ============================================================ */
    ["wheel", "touchstart"].forEach((evt) => {
      window.addEventListener(evt, releaseClickLock, { passive: true });
    });

    window.addEventListener("keydown", (e) => {
      const scrollKeys = ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"];
      if (scrollKeys.includes(e.key)) releaseClickLock();
    });

    /* ============================================================
       SCROLL LISTENER — update bubble баъд аз скролли ором
       ============================================================ */
    window.addEventListener(
      "scroll",
      () => {
        if (clickedNav) return;

        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(updateFromScroll, 100);
      },
      { passive: true }
    );

    /* ============================================================
       INITIAL — ҳубоб ба сексияи ҷорӣ (бе аниматсия)
       ============================================================ */
    const initialId = getClosestSection() || "home";
    setActive(initialId, false);
    updateBubble(false);

    if (bubble) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          bubble.classList.add("is-ready");
        });
      });
    }

    /* ============================================================
       RESIZE
       ============================================================ */
    window.addEventListener(
      "resize",
      () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          if (!clickedNav) {
            const closestId = getClosestSection();
            if (closestId) setActive(closestId, false);
          }
          updateBubble(false);
        });
      },
      { passive: true }
    );

    /* ============================================================
       FONTS LOADED
       ============================================================ */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => updateBubble(false));
    }

    /* ============================================================
       LANGUAGE SWITCH — матнҳо иваз мешаванд → андозаи нав
       ============================================================ */
    const langObserver = new MutationObserver(() => {
      setTimeout(() => updateBubble(false), 60);
    });
    langObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-lang"]
    });
  }

  window.KavronHeader = { init: initHeader };
})();