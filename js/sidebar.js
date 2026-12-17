(function () {
  function closestSidebar(el) {
    return el && el.closest ? el.closest("[data-sidebar]") : null;
  }

  function maiText(key, fallback, el) {
    var api = globalThis.__MAI_I18N__;
    if (!api || typeof api.t !== "function") return fallback;
    var host = el && el.closest ? el.closest("[locale]") : null;
    var override = host && host.getAttribute("locale");
    var text = override ? api.t(key, null, override) : api.t(key);
    return text && text !== key ? text : fallback;
  }

  function applySidebarLabels(sidebar) {
    if (!sidebar) return;
    var collapsed = sidebar.classList.contains("is-collapsed");
    var org = sidebar.querySelector("[data-sidebar-org]");
    if (org) {
      org.setAttribute(
        "aria-label",
        collapsed ? maiText("sidebar.expand", "展开侧栏", sidebar) : maiText("sidebar.org", "组织", sidebar),
      );
    }
    var collapse = sidebar.querySelector("[data-sidebar-collapse]");
    if (collapse) collapse.setAttribute("aria-label", maiText("sidebar.collapse", "收起侧栏", sidebar));
    var nav = sidebar.querySelector("nav");
    if (nav) nav.setAttribute("aria-label", maiText("sidebar.nav", "主导航", sidebar));
    var history = sidebar.querySelector('[data-collapsed-flyout="history"]');
    if (history) {
      var historyLabel = maiText("sidebar.history", "对话历史", sidebar);
      history.setAttribute("aria-label", historyLabel);
      if (history.hasAttribute("title")) history.setAttribute("title", historyLabel);
    }
    var projects = sidebar.querySelector('[data-collapsed-flyout="projects"]');
    if (projects) projects.setAttribute("aria-label", maiText("sidebar.projects", "项目列表", sidebar));
    var account = sidebar.querySelector(".user-menu");
    if (account) account.setAttribute("aria-label", maiText("sidebar.account", "个人中心", sidebar));
  }

  function refreshSidebarCopy() {
    document.querySelectorAll("[data-sidebar]").forEach(applySidebarLabels);
    document.querySelectorAll("[data-sidebar-empty]").forEach(function (el) {
      el.textContent = maiText("sidebar.empty", "暂无内容", el);
    });
  }

  function setCollapsed(sidebar, collapsed) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-collapsed", collapsed);
    sidebar.setAttribute("data-state", collapsed ? "collapsed" : "expanded");
    if (!collapsed) sidebar.classList.remove("is-hover");
    var expand = sidebar.querySelector("[data-sidebar-expand]");
    var collapse = sidebar.querySelector("[data-sidebar-collapse]");
    if (expand) expand.hidden = !collapsed;
    if (collapse) collapse.hidden = collapsed;
    applySidebarLabels(sidebar);
    closeUserMenus(sidebar);
    closeAllFlyouts();
  }

  function closeUserMenus(root) {
    (root || document).querySelectorAll("[data-user-menu].is-open, .user-menu.is-open").forEach(function (el) {
      el.classList.remove("is-open");
      if (el.hasAttribute("data-user-menu")) {
        var trigger = el.querySelector("[data-user-menu-trigger]");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
    (root || document).querySelectorAll(".user-menu-item.is-open").forEach(function (el) {
      el.classList.remove("is-open");
    });
  }

  var openFlyoutId = null;
  var openTimer = null;
  var closeTimer = null;
  var HOVER_CLOSE_MS = 120;
  var HOVER_SWITCH_MS = 80;

  function clearFlyoutTimers() {
    if (openTimer) {
      clearTimeout(openTimer);
      openTimer = null;
    }
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
  }

  function closeAllFlyouts(root) {
    clearFlyoutTimers();
    openFlyoutId = null;
    (root || document).querySelectorAll(".sidebar-flyout.is-open").forEach(function (el) {
      el.classList.remove("is-open");
    });
    (root || document).querySelectorAll(".nav-collapsed-only.is-flyout-open").forEach(function (el) {
      el.classList.remove("is-flyout-open");
      el.setAttribute("aria-expanded", "false");
    });
  }

  function positionFlyout(trigger, panel) {
    var rect = trigger.getBoundingClientRect();
    var top = rect.top;
    var left = rect.right + 12;
    panel.style.top = Math.max(8, top) + "px";
    panel.style.left = left + "px";
    requestAnimationFrame(function () {
      var box = panel.getBoundingClientRect();
      if (box.bottom > window.innerHeight - 8) {
        panel.style.top = Math.max(8, window.innerHeight - box.height - 8) + "px";
      }
      if (box.right > window.innerWidth - 8) {
        panel.style.left = Math.max(8, rect.left - box.width - 12) + "px";
      }
    });
  }

  function openFlyout(id, trigger, panel) {
    clearFlyoutTimers();
    closeAllFlyouts();
    openFlyoutId = id;
    trigger.classList.add("is-flyout-open");
    trigger.setAttribute("aria-expanded", "true");
    panel.classList.add("is-open");
    positionFlyout(trigger, panel);
  }

  function requestOpenFlyout(id, trigger, panel) {
    clearFlyoutTimers();
    if (openFlyoutId && openFlyoutId !== id) {
      openTimer = setTimeout(function () {
        openFlyout(id, trigger, panel);
      }, HOVER_SWITCH_MS);
      return;
    }
    openFlyout(id, trigger, panel);
  }

  function requestCloseFlyout() {
    clearFlyoutTimers();
    closeTimer = setTimeout(function () {
      closeAllFlyouts();
    }, HOVER_CLOSE_MS);
  }

  function buildFlyoutPanel(sidebar, sourceKey, trigger) {
    var source = sidebar.querySelector('[data-flyout-source="' + sourceKey + '"]');
    var panel = document.createElement("div");
    panel.className = "sidebar-flyout";
    panel.setAttribute("role", "menu");
    panel.setAttribute("data-flyout-panel", sourceKey);
    var list = document.createElement("ul");
    list.className = "sidebar-flyout-list";
    if (source) {
      source.querySelectorAll(".nav-item.nav-sub").forEach(function (item) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sidebar-flyout-item" + (item.classList.contains("is-active") ? " is-on" : "");
        btn.setAttribute("role", "menuitem");
        btn.textContent = (item.querySelector(".nav-text") || item).textContent.trim();
        btn.addEventListener("click", function () {
          source.querySelectorAll(".nav-item.nav-sub").forEach(function (el) {
            el.classList.toggle("is-active", el === item);
          });
          list.querySelectorAll(".sidebar-flyout-item").forEach(function (el) {
            el.classList.toggle("is-on", el === btn);
          });
          closeAllFlyouts();
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }
    if (!list.children.length) {
      var empty = document.createElement("div");
      empty.className = "sidebar-flyout-item";
      empty.style.cursor = "default";
      empty.setAttribute("data-sidebar-empty", "");
      empty.textContent = maiText("sidebar.empty", "暂无内容", sidebar);
      panel.appendChild(empty);
    } else {
      panel.appendChild(list);
    }
    document.body.appendChild(panel);
    return panel;
  }

  function initCollapsedFlyouts(sidebar) {
    var triggers = sidebar.querySelectorAll("[data-collapsed-flyout]");
    if (!triggers.length) return;
    triggers.forEach(function (trigger) {
      var id = trigger.getAttribute("data-collapsed-flyout");
      if (!id) return;
      var panel = buildFlyoutPanel(sidebar, id, trigger);
      trigger.setAttribute("aria-haspopup", "menu");
      trigger.setAttribute("aria-expanded", "false");

      trigger.addEventListener("pointerenter", function () {
        if (!sidebar.classList.contains("is-collapsed")) return;
        requestOpenFlyout(id, trigger, panel);
      });
      trigger.addEventListener("pointerleave", requestCloseFlyout);
      panel.addEventListener("pointerenter", clearFlyoutTimers);
      panel.addEventListener("pointerleave", requestCloseFlyout);
    });
  }

  function initCollapsedTooltips(sidebar) {
    sidebar.querySelectorAll("nav .nav-item:not(.nav-collapsed-only)").forEach(function (item) {
      var label = (item.querySelector(".nav-text") || item).textContent.trim();
      if (label && !item.getAttribute("title")) item.setAttribute("title", label);
    });
  }

  function initSidebar(sidebar) {
    if (!sidebar || sidebar.dataset.sidebarReady === "1") return;
    sidebar.dataset.sidebarReady = "1";
    if (!sidebar.hasAttribute("data-state")) {
      sidebar.setAttribute("data-state", sidebar.classList.contains("is-collapsed") ? "collapsed" : "expanded");
    }
    setCollapsed(sidebar, sidebar.classList.contains("is-collapsed"));

    var collapseBtn = sidebar.querySelector("[data-sidebar-collapse]");
    var expandBtn = sidebar.querySelector("[data-sidebar-expand]");
    var orgBtn = sidebar.querySelector("[data-sidebar-org]");
    if (collapseBtn) {
      collapseBtn.addEventListener("click", function () {
        closeAllFlyouts();
        setCollapsed(sidebar, true);
      });
    }
    if (expandBtn) {
      expandBtn.addEventListener("click", function () {
        closeAllFlyouts();
        setCollapsed(sidebar, false);
      });
    }
    // 收起态：整栏 hover 切换字标/展开图标；点组织钮展开（对齐线上 OrganizationSwitcher）
    sidebar.addEventListener("mouseenter", function () {
      if (sidebar.classList.contains("is-collapsed")) sidebar.classList.add("is-hover");
    });
    sidebar.addEventListener("mouseleave", function () {
      sidebar.classList.remove("is-hover");
    });
    if (orgBtn) {
      orgBtn.addEventListener("click", function () {
        if (!sidebar.classList.contains("is-collapsed")) return;
        closeAllFlyouts();
        setCollapsed(sidebar, false);
      });
    }

    bindNavGroups(sidebar);

    sidebar.querySelectorAll("nav .nav-item:not(.nav-collapsed-only)").forEach(function (item) {
      item.addEventListener("click", function () {
        sidebar.querySelectorAll("nav .nav-item.is-active").forEach(function (el) {
          el.classList.remove("is-active");
        });
        item.classList.add("is-active");
      });
    });

    initCollapsedTooltips(sidebar);
    initCollapsedFlyouts(sidebar);

    var userWrap = sidebar.querySelector("[data-user-menu]");
    if (!userWrap) return;
    var trigger = userWrap.querySelector("[data-user-menu-trigger]");
    var menu = userWrap.querySelector(".user-menu");
    if (!trigger || !menu) return;

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !menu.classList.contains("is-open");
      closeUserMenus();
      if (open) {
        userWrap.classList.add("is-open");
        menu.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });

    menu.querySelectorAll("[data-user-submenu]").forEach(function (row) {
      function toggleSub(e) {
        if (e.target.closest(".user-menu-sub")) return;
        e.stopPropagation();
        var wasOpen = row.classList.contains("is-open");
        menu.querySelectorAll(".user-menu-item.is-open").forEach(function (el) {
          el.classList.remove("is-open");
        });
        if (!wasOpen) row.classList.add("is-open");
        row.classList.toggle("is-active", !wasOpen);
      }
      row.addEventListener("click", toggleSub);
      row.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleSub(e);
        }
      });
    });

    menu.querySelectorAll("[data-menu-value]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var row = btn.closest("[data-user-submenu]");
        if (!row) return;
        row.querySelectorAll("[data-menu-value]").forEach(function (el) {
          el.classList.toggle("is-on", el === btn);
        });
        var meta = row.querySelector("[data-menu-label]");
        if (meta) meta.textContent = btn.getAttribute("data-menu-value") || btn.textContent.trim();
        closeUserMenus();
      });
    });
  }

  /** 绑定 `.nav-group` 开合；整栏外的原子标本也要能点。 */
  function bindNavGroups(root) {
    (root || document).querySelectorAll("[data-nav-group]").forEach(function (group) {
      if (group.dataset.navGroupReady === "1") return;
      var toggle = group.querySelector("[data-nav-group-toggle]");
      if (!toggle) return;
      group.dataset.navGroupReady = "1";
      toggle.addEventListener("click", function () {
        group.classList.toggle("is-closed");
        var chevron = toggle.querySelector(".nav-chevron");
        if (chevron) chevron.classList.toggle("is-open", !group.classList.contains("is-closed"));
      });
    });
  }

  function boot() {
    // 原子分组演示不依赖整栏；先绑上
    bindNavGroups(document);
    // 页面上还有未展开的 data-partial 时，交给 js/partials.js 插入后再 init
    if (document.querySelector("[data-partial]")) return;
    document.querySelectorAll("[data-sidebar]").forEach(initSidebar);
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-user-menu]")) closeUserMenus();
    if (!e.target.closest("[data-collapsed-flyout], .sidebar-flyout")) closeAllFlyouts();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeUserMenus();
      closeAllFlyouts();
    }
  });

  window.addEventListener("resize", function () {
    closeAllFlyouts();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  document.addEventListener("mai-locale", refreshSidebarCopy);

  window.MoreAISidebar = {
    init: initSidebar,
    setCollapsed: setCollapsed,
    bindNavGroups: bindNavGroups,
    closeUserMenus: closeUserMenus,
    closeAllFlyouts: closeAllFlyouts,
  };
})();
