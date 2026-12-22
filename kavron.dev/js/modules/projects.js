(function () {
  "use strict";

  /* ============================================================
     PROJECTS — 3 демо-лоиҳа
     Вақте файли demo сохта шуд → ready: true гузор.
     Тугмаи "Скоро" худкор фаъол мешавад ва ба demoUrl мебарад.
     ============================================================ */
  const PROJECTS = [
    {
      id: "restaurant",
      span: "is-large",
      typeKey: "project_1_type",
      titleKey: "project_1_title",
      descKey: "project_1_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Google Fonts"],
      url: "lumiere-restaurant.demo",
      mockup: "restaurant",
      demoUrl: "demos/restaurant/index.html",
      ready: false
    },
    {
      id: "store",
      span: "is-medium",
      typeKey: "project_2_type",
      titleKey: "project_2_title",
      descKey: "project_2_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Cart UI"],
      url: "aura-store.demo",
      mockup: "store",
      demoUrl: "demos/store/index.html",
      ready: false
    },
    {
      id: "dentist",
      span: "is-wide",
      typeKey: "project_3_type",
      titleKey: "project_3_title",
      descKey: "project_3_desc",
      stack: ["HTML5", "CSS3", "Vanilla JS", "Figma"],
      url: "denta-clinic.demo",
      mockup: "dentist",
      demoUrl: "demos/dentist/index.html",
      ready: false
    }
  ];

  /* ============================================================
     MOCKUP HTML — 3 услуби гуногун
     ============================================================ */
  function getMockupHTML(kind) {
    if (kind === "restaurant") {
      return `
        <div class="mock mock-restaurant">
          <div class="mr-bar"><b>LUMIÈRE</b><span>МЕНЮ</span><span>О НАС</span><span>БРОНЬ</span></div>
          <div class="mr-hero">
            <div class="mr-copy">
              <span class="mr-eyebrow">FRENCH CUISINE</span>
              <div class="mr-h">Вкус <em>Парижа</em><br/>в сердце города</div>
              <div class="mr-p"></div>
              <div class="mr-cta"></div>
            </div>
            <div class="mr-img"></div>
          </div>
          <div class="mr-cards">
            <div class="mr-card"></div>
            <div class="mr-card"></div>
            <div class="mr-card"></div>
          </div>
        </div>`;
    }

    if (kind === "store") {
      return `
        <div class="mock mock-store">
          <div class="ms-top">
            <b>AURA</b>
            <div class="ms-search"></div>
            <div class="ms-cart"></div>
          </div>
          <div class="ms-banner">
            <div class="ms-b-copy">
              <div class="ms-b-h">Новая<br/>коллекция</div>
              <div class="ms-b-cta"></div>
            </div>
            <div class="ms-b-img"></div>
          </div>
          <div class="ms-grid">
            <div class="ms-item"></div>
            <div class="ms-item"></div>
            <div class="ms-item"></div>
            <div class="ms-item"></div>
          </div>
        </div>`;
    }

    // dentist
    return `
      <div class="mock mock-dentist">
        <div class="md-top"><b>DENTA</b><span>УСЛУГИ</span><span>ВРАЧИ</span><span>ЗАПИСЬ</span></div>
        <div class="md-hero">
          <div class="md-copy">
            <div class="md-h">Здоровая улыбка<br/><em>без стресса</em></div>
            <div class="md-p"></div>
            <div class="md-cta"></div>
          </div>
          <div class="md-badge">
            <svg viewBox="0 0 24 24" width="28" height="28"><path d="M12 3c-3 0-4 1.3-4 3v2h4v1H6.5C4.6 9 3.5 10.6 3.5 13s1.1 4 3 4H8v-2.5C8 12.8 9.3 12 11 12h3c1.7 0 3-1.3 3-3V6c0-1.7-1.3-3-5-3Z" fill="#38BDF8" opacity="0.7"/></svg>
          </div>
        </div>
        <div class="md-cards">
          <div class="md-card"></div>
          <div class="md-card"></div>
          <div class="md-card"></div>
        </div>
      </div>`;
  }

  /* ============================================================
     BUILD CARD
     ============================================================ */
  function buildCard(project, dict) {
    const card = document.createElement("article");
    card.className = `project-card ${project.span} scroll-reveal`;
    card.dataset.id = project.id;

    const type = dict[project.typeKey] || "";
    const title = dict[project.titleKey] || "";
    const desc = dict[project.descKey] || "";
    const stackHTML = project.stack.map((t) => `<span>${t}</span>`).join("");
    const isReady = !!project.ready;

    const linkLabelKey = isReady ? "projects_view" : "projects_soon";
    const linkLabelDefault = isReady ? "Смотреть проект" : "Скоро";
    const linkIcon = isReady
      ? "M7 17 17 7M9 7h8v8"
      : "M5 12h14M13 6l6 6-6 6";

    card.innerHTML = `
      <div class="project-preview">
        <div class="project-browser">
          <span class="pb-dot r"></span>
          <span class="pb-dot y"></span>
          <span class="pb-dot g"></span>
          <span class="pb-url">${project.url}</span>
        </div>
        <div class="project-preview-inner">
          ${getMockupHTML(project.mockup)}
        </div>
      </div>

      <div class="project-body">
        <div class="project-meta">
          <span class="project-type">${type}</span>
          <span class="project-demo" data-i18n="projects_demo_badge">DEMO</span>
        </div>
        <h3 class="project-title">${title}</h3>
        <p class="project-desc">${desc}</p>
        <div class="project-stack">${stackHTML}</div>
        <div class="project-footer">
          <span class="project-link ${isReady ? "" : "is-soon"}">
            <span data-i18n="${linkLabelKey}">${linkLabelDefault}</span>
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="${linkIcon}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </span>
        </div>
      </div>
    `;

    return card;
  }

  /* ============================================================
     SPOTLIGHT (cursor follow)
     ============================================================ */
  function attachSpotlight(card) {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty("--mx", x + "%");
      card.style.setProperty("--my", y + "%");
    });
  }

  /* ============================================================
     MODAL
     ============================================================ */
  let modal, previewEl, typeEl, titleEl, descEl, stackEl, demoBtn;

  function openModal(project, dict) {
    if (!modal) return;

    const type = dict[project.typeKey] || "";
    const title = dict[project.titleKey] || "";
    const desc = dict[project.descKey] || "";
    const isReady = !!project.ready;

    typeEl.textContent = type;
    titleEl.textContent = title;
    descEl.textContent = desc;
    stackEl.innerHTML = project.stack.map((t) => `<span>${t}</span>`).join("");

    previewEl.innerHTML = `
      <div class="project-browser">
        <span class="pb-dot r"></span>
        <span class="pb-dot y"></span>
        <span class="pb-dot g"></span>
        <span class="pb-url">${project.url}</span>
      </div>
      <div class="project-preview-inner">${getMockupHTML(project.mockup)}</div>
    `;

    if (demoBtn) {
      if (isReady) {
        demoBtn.classList.remove("is-disabled");
        demoBtn.removeAttribute("aria-disabled");
        demoBtn.setAttribute("href", project.demoUrl);
        demoBtn.setAttribute("target", "_blank");
        demoBtn.setAttribute("rel", "noopener");
        demoBtn.textContent = dict.projects_modal_open || "Открыть демо-сайт";
      } else {
        demoBtn.classList.add("is-disabled");
        demoBtn.setAttribute("aria-disabled", "true");
        demoBtn.removeAttribute("href");
        demoBtn.removeAttribute("target");
        demoBtn.removeAttribute("rel");
        demoBtn.textContent = dict.projects_modal_soon || "Скоро";
      }
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  /* ============================================================
     RENDER
     ============================================================ */
  function renderProjects() {
    const grid = document.getElementById("projects-grid");
    if (!grid) return;

    const lang = document.documentElement.dataset.lang || "ru";
    const dict = (window.KAVRON_TRANSLATIONS && window.KAVRON_TRANSLATIONS[lang]) || {};

    grid.innerHTML = "";

    PROJECTS.forEach((p) => {
      const card = buildCard(p, dict);
      attachSpotlight(card);
      card.addEventListener("click", () => openModal(p, dict));
      grid.appendChild(card);
    });

    // Re-init scroll reveal for new cards
    if (window.KavronScrollReveal && typeof window.KavronScrollReveal.init === "function") {
      window.KavronScrollReveal.init();
    }
  }

  /* ============================================================
     INIT
     ============================================================ */
  function initProjects() {
    modal = document.getElementById("project-modal");
    if (!modal) return;

    previewEl = document.getElementById("pm-preview");
    typeEl = document.getElementById("pm-type");
    titleEl = document.getElementById("pm-title");
    descEl = document.getElementById("pm-desc");
    stackEl = document.getElementById("pm-stack");
    demoBtn = document.getElementById("pm-demo-link");

    modal.querySelectorAll("[data-pm-close]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });

    renderProjects();

    // Re-render on language change
    const observer = new MutationObserver(() => renderProjects());
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-lang"]
    });
  }

  window.KavronProjects = {
    init: initProjects,
    render: renderProjects
  };
})();