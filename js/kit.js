(function () {
  const root = document.documentElement;
  const key = "moreai-theme";
  const localeKey = "moreai-locale";

  function paintSwatches() {
    document.querySelectorAll("[data-swatch]").forEach((el) => {
      const probe = el.querySelector("i");
      const label = el.querySelector(".swatch-value");
      if (!probe || !label) return;
      label.textContent = getComputedStyle(probe).backgroundColor;
    });
  }

  function applyTheme(dark) {
    root.classList.toggle("theme-dark", dark);
    root.classList.toggle("dark", dark);
    try {
      localStorage.setItem(key, dark ? "dark" : "light");
    } catch (error) {
      /* 文件协议下本地存储可能不可用，主题仍切到当前页。 */
    }
    paintSwatches();
  }

  function getCurrentLocale() {
    try {
      const stored = localStorage.getItem(localeKey);
      if (stored === "en-US" || stored === "zh-CN") return stored;
    } catch (error) {
      /* 文件协议下本地存储可能不可用。 */
    }
    if (window.MoreAI && typeof window.MoreAI.getLocale === "function") {
      return window.MoreAI.getLocale();
    }
    return "zh-CN";
  }

  function applyLocale(locale) {
    const normalized = locale === "en-US" ? "en-US" : "zh-CN";
    try {
      localStorage.setItem(localeKey, normalized);
    } catch (error) {
      /* 文件协议下本地存储可能不可用，语言仍切到当前页。 */
    }
    if (window.MoreAI && typeof window.MoreAI.setLocale === "function") {
      window.MoreAI.setLocale(normalized);
    }
    updateLocaleButtons(normalized);
  }

  function updateLocaleButtons(locale) {
    const label = locale === "en-US" ? "En" : "中";
    const ariaLabel = locale === "en-US" ? "Switch to Chinese" : "切换到英文";
    document.querySelectorAll("[data-locale-toggle]").forEach((btn) => {
      btn.textContent = label;
      btn.setAttribute("aria-label", ariaLabel);
      btn.setAttribute("data-current-locale", locale);
    });
    document.querySelectorAll("[data-locale]").forEach((btn) => {
      const btnLocale = btn.getAttribute("data-locale");
      btn.classList.toggle("is-active", btnLocale === locale);
    });
  }

  function isLibraryPage() {
    const path = window.location.pathname;
    return path.includes("/library/") || path.endsWith("/library");
  }

  function injectLocaleButtons() {
    if (!isLibraryPage()) return;
    document.querySelectorAll(".kit-actions").forEach((actions) => {
      if (actions.querySelector("[data-locale-toggle]")) return;
      const themeBtn = actions.querySelector("[data-theme-toggle]");
      if (!themeBtn) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline btn-sm";
      btn.setAttribute("data-locale-toggle", "");
      const locale = getCurrentLocale();
      btn.textContent = locale === "en-US" ? "En" : "中";
      btn.setAttribute("aria-label", locale === "en-US" ? "Switch to Chinese" : "切换到英文");
      btn.setAttribute("data-current-locale", locale);
      themeBtn.insertAdjacentElement("afterend", btn);
    });
  }

  try {
    if (localStorage.getItem(key) === "dark") applyTheme(true);
  } catch (error) {
    /* 同上。 */
  }

  function initLocale() {
    const locale = getCurrentLocale();
    if (window.MoreAI && typeof window.MoreAI.setLocale === "function") {
      const current = window.MoreAI.getLocale ? window.MoreAI.getLocale() : "zh-CN";
      if (current !== locale) {
        window.MoreAI.setLocale(locale);
      }
    }
    injectLocaleButtons();
    updateLocaleButtons(locale);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLocale);
  } else {
    initLocale();
  }

  document.addEventListener("mai-locale", (event) => {
    const locale = event.detail && event.detail.locale;
    if (locale) updateLocaleButtons(locale);
  });

  async function copyPrompt(btn) {
    const path = btn.getAttribute("data-copy-prompt");
    if (!path) return;
    const label = btn.textContent;
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(String(res.status));
      const text = await res.text();
      await navigator.clipboard.writeText(text);
      btn.textContent = "已复制";
      window.setTimeout(() => {
        btn.textContent = label;
      }, 1600);
    } catch (error) {
      btn.textContent = "复制失败";
      window.setTimeout(() => {
        btn.textContent = label;
      }, 1600);
    }
  }

  document.addEventListener("click", (event) => {
    const theme = event.target.closest("[data-theme-toggle]");
    if (theme) {
      applyTheme(!root.classList.contains("theme-dark"));
      return;
    }

    const localeToggle = event.target.closest("[data-locale-toggle]");
    if (localeToggle) {
      const current = localeToggle.getAttribute("data-current-locale") || getCurrentLocale();
      const next = current === "en-US" ? "zh-CN" : "en-US";
      applyLocale(next);
      return;
    }

    const localeBtn = event.target.closest("[data-locale]");
    if (localeBtn) {
      const locale = localeBtn.getAttribute("data-locale");
      if (locale) applyLocale(locale);
      return;
    }

    const promptBtn = event.target.closest("[data-copy-prompt]");
    if (promptBtn) {
      event.preventDefault();
      copyPrompt(promptBtn);
      return;
    }

    const stateBtn = event.target.closest("[data-set-state]");
    if (stateBtn) {
      const stage = document.querySelector("[data-demo-state]");
      if (!stage) return;
      const next = stateBtn.getAttribute("data-set-state");
      stage.setAttribute("data-demo-state", next);
      document.querySelectorAll("[data-set-state]").forEach((btn) => {
        btn.classList.toggle("is-active", btn === stateBtn);
      });
      return;
    }

    const opener = event.target.closest("[data-open-dialog]");
    if (opener) {
      const dialog = document.getElementById(opener.getAttribute("data-open-dialog"));
      if (dialog && typeof dialog.showModal === "function") dialog.showModal();
      return;
    }

    const closer = event.target.closest("[data-close-dialog]");
    if (closer) {
      closer.closest("dialog")?.close();
      return;
    }

    const think = event.target.closest("[data-think-toggle], .think-head, .think-done-head, .think-stage-head");
    if (think) {
      if (think.__moreaiThinkBound) return; /* js/thinking.js 已绑 */
      const block = think.closest(".think");
      if (!block) return;
      const open = block.classList.toggle("open");
      think.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }

    const choice = event.target.closest(".choice");
    if (choice) {
      const group = choice.closest(".ask-options");
      group?.querySelectorAll(".choice").forEach((item) => item.classList.remove("is-on"));
      choice.classList.add("is-on");
      return;
    }

    const nav = event.target.closest(".sidebar .nav-item");
    if (nav && !nav.classList.contains("is-disabled")) {
      nav.parentElement.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("is-active"));
      nav.classList.add("is-active");
    }
  });

  document.querySelectorAll(".composer").forEach((form) => {
    const field = form.querySelector("textarea, input");
    const send = form.querySelector(".composer-send");
    if (!field || !send) return;
    const sync = () => {
      send.disabled = field.value.trim().length === 0;
    };
    field.addEventListener("input", sync);
    sync();
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = field.value.trim();
      if (!text) return;
      const list = form.closest(".conversation")?.querySelector(".messages-inner");
      if (list) {
        const row = document.createElement("div");
        row.className = "user-msg";
        row.textContent = text;
        const ready = list.querySelector('.state-panel[data-state="ready"]') || list;
        ready.appendChild(row);
      }
      field.value = "";
      sync();
    });
  });

  paintSwatches();
})();
