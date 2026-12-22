(function () {
  "use strict";

  const STORAGE_KEY = "kavron-lang";
  const SUPPORTED = ["ru", "tj", "en", "fr"];
  const DEFAULT_LANG = "ru";
  const LABELS = { ru: "RU", tj: "TJ", en: "EN", fr: "FR" };
  const LANG_NAMES = { ru: "Русский", tj: "Тоҷикӣ", en: "English", fr: "Français" };

  let currentLang = DEFAULT_LANG;
  let switching = false;

  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getInitialLang() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
    return DEFAULT_LANG;
  }

  /* ============================================================
     APPLY TRANSLATION — фактическая смена текста (мгновенная)
     ============================================================ */
  function applyTranslation(lang) {
    const dict = window.KAVRON_TRANSLATIONS[lang] || window.KAVRON_TRANSLATIONS[DEFAULT_LANG];

    document.documentElement.lang = lang;
    document.documentElement.dataset.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key]) el.setAttribute("placeholder", dict[key]);
    });

    const codeEl = document.getElementById("current-lang-code");
    const flagEl = document.getElementById("current-flag");
    if (codeEl) codeEl.textContent = LABELS[lang];
    if (flagEl) flagEl.dataset.flag = lang;

    document.querySelectorAll(".lang-option").forEach((opt) => {
      const isSelected = opt.dataset.lang === lang;
      opt.classList.toggle("is-selected", isSelected);
      opt.setAttribute("aria-selected", String(isSelected));
    });

    document.querySelectorAll(".mobile-lang-btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.langOption === lang);
    });

    currentLang = lang;
  }

  /* ============================================================
     LOADER — show / hide
     ============================================================ */
  function showLoader(targetLang) {
    const loader = document.getElementById("lang-loader");
    const label = document.getElementById("loader-label");
    if (!loader) return;

    if (label) label.textContent = LANG_NAMES[targetLang] || "";

    loader.classList.add("is-visible");

    // Force reflow before adding is-loading (барои он ки transition-и progress бардурӯст кор кунад)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        loader.classList.add("is-loading");
      });
    });
  }

  function hideLoader() {
    const loader = document.getElementById("lang-loader");
    if (!loader) return;

    loader.classList.remove("is-visible");

    // Reset progress bar пас аз fade-out
    setTimeout(() => {
      loader.classList.remove("is-loading");
    }, 500);
  }

  /* ============================================================
     CLOSE MOBILE MENU (if open)
     ============================================================ */
  function closeMobileMenuIfOpen() {
    const mobileMenu = document.getElementById("mobile-menu");
    if (!mobileMenu || !mobileMenu.classList.contains("is-open")) return;

    mobileMenu.classList.remove("is-open");
    mobileMenu.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    const menuToggle = document.getElementById("menu-toggle");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
  }

  /* ============================================================
     SET LANGUAGE — оркестр: loader → swap → fade out
     ============================================================ */
    function setLanguage(lang) {
    if (!SUPPORTED.includes(lang)) return;
    if (lang === currentLang) return;
    if (switching) return;

    // Reduced motion — instant swap, no loader
    if (prefersReducedMotion()) {
      localStorage.setItem(STORAGE_KEY, lang);
      applyTranslation(lang);
      // Scroll to top
      window.scrollTo(0, 0);
      return;
    }

    switching = true;
    localStorage.setItem(STORAGE_KEY, lang);
    closeMobileMenuIfOpen();

    // 1) Показать loader
    showLoader(lang);

    // 2) Scroll to top — ДАР ВАҚТИ LOADER (корбар намебинад!)
    window.scrollTo(0, 0);

    // 3) Поменять текст в середине загрузки
    setTimeout(() => {
      applyTranslation(lang);
    }, 800);

    // 4) Начать fade-out loader
    setTimeout(() => {
      hideLoader();
    }, 1700);

    // 5) Разблокировать переключение
    setTimeout(() => {
      switching = false;
    }, 2100);
  }

  /* ============================================================
     INIT
     ============================================================ */
  window.KavronI18n = {
    init() {
      // Initial render — instant, no loader
      applyTranslation(getInitialLang());

      const switcher = document.getElementById("lang-switcher");
      const btn = document.getElementById("lang-btn");
      const dropdown = document.getElementById("lang-dropdown");

      if (btn && switcher && dropdown) {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const open = switcher.classList.toggle("is-open");
          btn.setAttribute("aria-expanded", String(open));
        });

        dropdown.addEventListener("click", (e) => {
          const option = e.target.closest(".lang-option");
          if (!option) return;
          setLanguage(option.dataset.lang);
          switcher.classList.remove("is-open");
          btn.setAttribute("aria-expanded", "false");
        });

        document.addEventListener("click", (e) => {
          if (!switcher.contains(e.target)) {
            switcher.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }
        });
      }

      document.querySelectorAll(".mobile-lang-btn").forEach((b) => {
        b.addEventListener("click", () => setLanguage(b.dataset.langOption));
      });
    },
    setLanguage
  };
})();