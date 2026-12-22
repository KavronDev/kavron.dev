(function () {
  "use strict";

  /* ============================================================
     FORM ENDPOINT
     Вақте backend / Formspree / API пайваст шуд:
     ин ҷо URL-ро гузор (масалан "https://formspree.io/f/xxxxx").
     То он вақт форма ростқавлона паёми "демо-режим" медиҳад.
     ============================================================ */
  const FORM_ENDPOINT = "";

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let form, submitBtn, statusEl, currentDict;

  function getDict() {
    const lang = document.documentElement.dataset.lang || "ru";
    return (window.KAVRON_TRANSLATIONS && window.KAVRON_TRANSLATIONS[lang]) || {};
  }

  function getField(name) {
    return form ? form.elements[name] : null;
  }

  function setError(name, messageKey) {
    const field = getField(name);
    const errEl = form ? form.querySelector(`[data-error-for="${name}"]`) : null;
    const dict = getDict();

    if (field) {
      field.classList.toggle("is-invalid", !!messageKey);
      field.setAttribute("aria-invalid", messageKey ? "true" : "false");
    }
    if (errEl) {
      errEl.textContent = messageKey ? (dict[messageKey] || "") : "";
      errEl.dataset.errorKey = messageKey || "";
    }
  }

  function clearAllErrors() {
    ["name", "email", "projectType", "budget", "message"].forEach((n) => setError(n, ""));
  }

  function validate() {
    let valid = true;
    clearAllErrors();

    const nameVal = (getField("name")?.value || "").trim();
    const emailVal = (getField("email")?.value || "").trim();
    const typeVal = getField("projectType")?.value || "";
    const budgetVal = getField("budget")?.value || "";
    const msgVal = (getField("message")?.value || "").trim();

    if (nameVal.length < 2) {
      setError("name", "contact_err_name");
      valid = false;
    }
    if (!EMAIL_RE.test(emailVal)) {
      setError("email", "contact_err_email");
      valid = false;
    }
    if (!typeVal) {
      setError("projectType", "contact_err_type");
      valid = false;
    }
    if (!budgetVal) {
      setError("budget", "contact_err_budget");
      valid = false;
    }
    if (msgVal.length < 15) {
      setError("message", "contact_err_msg");
      valid = false;
    }

    return valid;
  }

  function setStatus(type, messageKey) {
    if (!statusEl) return;
    const dict = getDict();
    statusEl.classList.remove("is-info", "is-success", "is-error", "is-visible");

    if (!messageKey) return;

    statusEl.classList.add("is-visible", "is-" + type);
    statusEl.textContent = dict[messageKey] || "";
    statusEl.dataset.statusKey = messageKey;
    statusEl.dataset.statusType = type;
  }

  function setLoading(isLoading) {
    if (!submitBtn) return;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitBtn.disabled = isLoading;

    const dict = getDict();
    const labelSpan = submitBtn.querySelector("span[data-i18n]");
    if (labelSpan) {
      labelSpan.textContent = isLoading
        ? (dict.contact_submit_sending || "Отправка...")
        : (dict.contact_submit || "Отправить заявку");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("", "");
    if (!validate()) return;

    const payload = {
      name: (getField("name")?.value || "").trim(),
      email: (getField("email")?.value || "").trim(),
      projectType: getField("projectType")?.value || "",
      budget: getField("budget")?.value || "",
      message: (getField("message")?.value || "").trim(),
      lang: document.documentElement.dataset.lang || "ru"
    };

    setLoading(true);

    // Backend нест -> ростқавлона паёми демо-режим
    if (!FORM_ENDPOINT) {
      await new Promise((res) => setTimeout(res, 600));
      setLoading(false);
      setStatus("info", "contact_status_demo");
      return;
    }

    // Backend ҳаст -> фиристодани воқеӣ
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("Request failed");

      setLoading(false);
      setStatus("success", "contact_status_success");
      form.reset();
    } catch (err) {
      setLoading(false);
      setStatus("error", "contact_status_error");
    }
  }

  function reapplyOnLanguageChange() {
    // Агар хатои фаъол бошад — матни онро бо забони нав навсозӣ кун
    if (!form) return;
    form.querySelectorAll(".form-error").forEach((el) => {
      const key = el.dataset.errorKey;
      if (key) {
        const dict = getDict();
        el.textContent = dict[key] || el.textContent;
      }
    });

    // Агар статус фаъол бошад — матни онро навсозӣ кун
    if (statusEl && statusEl.classList.contains("is-visible")) {
      const key = statusEl.dataset.statusKey;
      const type = statusEl.dataset.statusType || "info";
      if (key) setStatus(type, key);
    }
  }

  function initContact() {
    form = document.getElementById("contact-form");
    if (!form) return;

    submitBtn = document.getElementById("cf-submit");
    statusEl = document.getElementById("cf-status");

    form.addEventListener("submit", handleSubmit);

    // Live clear error ҳангоми навиштан/интихоб
    ["name", "email", "projectType", "budget", "message"].forEach((name) => {
      const field = getField(name);
      if (!field) return;
      const evt = field.tagName === "SELECT" ? "change" : "input";
      field.addEventListener(evt, () => {
        const errEl = form.querySelector(`[data-error-for="${name}"]`);
        if (errEl && errEl.textContent) setError(name, "");
      });
    });

    // Навсозии матнҳо ҳангоми ивази забон
    const observer = new MutationObserver(reapplyOnLanguageChange);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-lang"]
    });
  }

  window.KavronContact = { init: initContact };
})();