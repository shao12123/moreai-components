(function () {
  const root = document.documentElement;
  const key = "moreai-theme";
  const localeKey = document.body?.dataset.readingLocale ? "moreai-demo-locale" : "moreai-locale";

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
    syncComponentLocale(normalized);
    updateLocaleButtons(normalized);
    applyPageI18n(normalized);
  }

  function updateLocaleButtons(locale) {
    const demoOnly = document.body.dataset.readingLocale === "zh-CN";
    const label = demoOnly ? (locale === "en-US" ? "演示：英文" : "演示：中文") : (locale === "en-US" ? "En" : "中");
    const ariaLabel = demoOnly ? (locale === "en-US" ? "将演示切换为中文" : "将演示切换为英文") : (locale === "en-US" ? "Switch to Chinese" : "切换到英文");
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

  const i18nState = new WeakMap();

  function i18nAttrTargets(el) {
    const targets = [];
    for (const attr of el.attributes) {
      const match = /^data-i18n-(.+)-en$/.exec(attr.name);
      if (match) targets.push(match[1]);
    }
    return targets;
  }

  function rememberI18n(el) {
    let state = i18nState.get(el);
    if (state) return state;
    state = { text: null, attrs: {}, stepsSig: null };
    if (el.hasAttribute("data-i18n-en")) state.text = el.textContent;
    i18nAttrTargets(el).forEach((target) => {
      state.attrs[target] = el.getAttribute(target);
    });
    i18nState.set(el, state);
    return state;
  }

  function preserveEdges(sample, core) {
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(sample == null ? "" : sample);
    if (!match) return core;
    return match[1] + core + match[3];
  }

  function sameText(current, zh, en) {
    if (current == null) return false;
    const raw = String(current);
    if (raw === zh || raw === en) return true;
    const trim = raw.trim();
    return trim.length > 0 && (trim === String(zh || "").trim() || trim === String(en || "").trim());
  }

  function jsonSame(current, zh, en) {
    const norm = (value) => {
      if (typeof value !== "string" || !value) return null;
      try {
        return JSON.stringify(JSON.parse(value));
      } catch (error) {
        return null;
      }
    };
    const cur = norm(typeof current === "string" ? current : String(current || ""));
    if (!cur) return false;
    return cur === norm(zh) || cur === norm(en);
  }

  function propName(attr) {
    if (attr === "aria-label" || attr === "aria-labelledby" || attr === "aria-describedby" || attr === "prefix") {
      return null;
    }
    if (attr.indexOf("-") === -1) return attr;
    return attr.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
  }

  function writeText(el, zh, en, next) {
    const core = String(next || "").trim();
    if (!el.tagName.includes("-") && el.children.length === 0) {
      if (!sameText(el.textContent, zh, en)) return;
      const value = preserveEdges(el.textContent, core);
      if (el.textContent !== value) el.textContent = value;
      return;
    }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const parent = node.parentElement;
      if (parent && parent !== el && parent.closest("[data-i18n-en]") !== el) {
        node = walker.nextNode();
        continue;
      }
      if (sameText(node.data, zh, en)) {
        const value = preserveEdges(node.data, core);
        if (node.data !== value) node.data = value;
      }
      node = walker.nextNode();
    }
  }

  function writeAttr(el, target, zh, en, next, state) {
    if (target === "prefix" || next == null) return;
    const prop = propName(target);
    if (target === "steps") {
      const liveSig = Array.isArray(el.steps) ? JSON.stringify(el.steps) : null;
      if (state.stepsSig && liveSig && liveSig !== state.stepsSig) return;
      if (el.getAttribute(target) === next && state.stepsSig && state.stepsSig === liveSig) return;
      el.setAttribute(target, next);
      try {
        el.steps = JSON.parse(next);
        state.stepsSig = Array.isArray(el.steps) ? JSON.stringify(el.steps) : null;
      } catch (error) {
        /* 配置不是合法 JSON 时只保留属性，不打断页面。 */
      }
      return;
    }
    let current = el.getAttribute(target);
    if (prop && prop in el && typeof el[prop] === "string") current = el[prop];
    if (target === "value") {
      const live = "value" in el ? el.value : current;
      if (!sameText(live, zh, en) && !jsonSame(live, zh, en)) return;
    } else if (!sameText(current, zh, en) && !jsonSame(current, zh, en)) {
      return;
    }
    if (el.getAttribute(target) !== next) el.setAttribute(target, next);
    if (prop && prop in el && (typeof el[prop] === "string" || el[prop] == null)) {
      if (el[prop] !== next) el[prop] = next;
    }
  }

  function applyI18nElement(el, locale) {
    if (!el || !el.hasAttribute || !el.hasAttribute("data-i18n")) return;
    const state = rememberI18n(el);
    const english = locale === "en-US";
    if (el.hasAttribute("data-i18n-en")) {
      const en = el.getAttribute("data-i18n-en") || "";
      const zh = state.text == null ? "" : state.text;
      writeText(el, zh, en, english ? en : zh);
    }
    i18nAttrTargets(el).forEach((target) => {
      const en = el.getAttribute("data-i18n-" + target + "-en");
      const zh = state.attrs[target];
      writeAttr(el, target, zh, en, english ? en : zh, state);
    });
  }

  function readingLocale(locale = getCurrentLocale()) {
    const fixed = document.body.dataset.readingLocale;
    return fixed === "zh-CN" || fixed === "en-US" ? fixed : locale;
  }

  function applyPageI18n(locale) {
    if (!isLibraryPage()) return;
    const language = readingLocale(locale);
    if (document.body.dataset.readingLocale) root.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((el) => applyI18nElement(el, language));
  }

  function syncComponentLocale(locale) {
    if (!window.MoreAI || typeof window.MoreAI.setLocale !== "function") return false;
    const current = typeof window.MoreAI.getLocale === "function" ? window.MoreAI.getLocale() : "zh-CN";
    if (current !== locale) window.MoreAI.setLocale(locale);
    return true;
  }

  window.MoreAIKit = {
    locale: getCurrentLocale,
    configuredText(el, fallback) {
      if (!el) return fallback;
      if (readingLocale() === "en-US" && el.getAttribute("data-i18n-en")) {
        return el.getAttribute("data-i18n-en");
      }
      const state = i18nState.get(el);
      if (state && state.text != null) return String(state.text).trim();
      return fallback;
    },
    configuredAttr(el, name, fallback) {
      if (readingLocale() === "en-US" && el) {
        const en = el.getAttribute("data-i18n-" + name + "-en");
        if (en) return en;
      }
      return fallback;
    },
  };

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
    injectLocaleButtons();
    updateLocaleButtons(locale);
    applyPageI18n(locale);
    if (!syncComponentLocale(locale)) {
      let tries = 0;
      const timer = window.setInterval(() => {
        tries += 1;
        if (syncComponentLocale(getCurrentLocale()) || tries > 40) window.clearInterval(timer);
      }, 50);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLocale);
  } else {
    initLocale();
  }

  document.addEventListener("mai-locale", (event) => {
    const locale = event.detail && event.detail.locale;
    if (locale !== "en-US" && locale !== "zh-CN") return;
    try {
      localStorage.setItem(localeKey, locale);
    } catch (error) {
      /* 文件协议下本地存储可能不可用。 */
    }
    updateLocaleButtons(locale);
    applyPageI18n(locale);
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
    if (nav && !nav.closest("[data-sidebar]") && !nav.classList.contains("is-disabled")) {
      nav.parentElement.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("is-active"));
      nav.classList.add("is-active");
    }
  });

  document.querySelectorAll(".composer").forEach((form) => {
    if (form.closest("mai-composer")) return;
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
