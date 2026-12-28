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
    sidebar.querySelectorAll(".sidebar-nav-primary > .nav-item, .nav-parent-main").forEach(function (item) {
      var label = item.querySelector(".nav-text")?.textContent.trim();
      if (!label) return;
      item.setAttribute("aria-label", label);
      if (collapsed) item.title = label;
      else item.removeAttribute("title");
    });
    var collapse = sidebar.querySelector("[data-sidebar-collapse]");
    if (collapse) collapse.setAttribute("aria-label", maiText("sidebar.collapse", "收起侧栏", sidebar));
    var nav = sidebar.querySelector("nav");
    if (nav) nav.setAttribute("aria-label", maiText("sidebar.nav", "主导航", sidebar));
    var history = sidebar.querySelector('[data-collapsed-flyout="history"]');
    if (history) {
      var historyLabel = maiText("sidebar.recent", "最近", sidebar);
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
    var host = sidebar.closest("mai-toolbar");
    if (host && host.state !== sidebar.dataset.state) host.state = sidebar.dataset.state;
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

  function buildFlyoutPanel(sidebar, sourceKey) {
    var source = sidebar.querySelector('[data-flyout-source="' + sourceKey + '"]');
    var panel = document.createElement("div");
    panel.className = "sidebar-flyout";
    panel.setAttribute("role", "menu");
    panel.setAttribute("data-flyout-panel", sourceKey);
    var list = document.createElement("ul");
    list.className = "sidebar-flyout-list";
    if (source) {
      source.querySelectorAll("[data-project], [data-nav-id]").forEach(function (item) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sidebar-flyout-item" + (item.classList.contains("is-active") ? " is-on" : "");
        btn.setAttribute("role", "menuitem");
        btn.textContent = (item.querySelector(".nav-text") || item).textContent.trim();
        btn.addEventListener("click", function () {
          if (item.hasAttribute("data-project")) {
            setCollapsed(sidebar, false);
            setGroupOpen(source, true);
            if (item.getAttribute("aria-expanded") !== "true") item.click();
            item.focus();
          } else {
            item.click();
          }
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
      var panel;
      function getPanel() {
        if (panel) return panel;
        panel = buildFlyoutPanel(sidebar, id);
        panel.addEventListener("pointerenter", clearFlyoutTimers);
        panel.addEventListener("pointerleave", requestCloseFlyout);
        return panel;
      }
      trigger.addEventListener("click", function () {
        if (!sidebar.classList.contains("is-collapsed")) return;
        openFlyout(id, trigger, getPanel());
        panel.querySelector("button")?.focus();
      });
      sidebar.addEventListener("sidebar-" + id + "-changed", function () {
        if (panel) {
          panel.remove();
          panel = null;
        }
      });
      trigger.setAttribute("aria-haspopup", "menu");
      trigger.setAttribute("aria-expanded", "false");

      trigger.addEventListener("pointerenter", function () {
        if (sidebar.classList.contains("is-collapsed")) requestOpenFlyout(id, trigger, getPanel());
      });
      trigger.addEventListener("pointerleave", requestCloseFlyout);
    });
  }

  function setGroupOpen(group, open) {
    group.classList.toggle("is-closed", !open);
    group.querySelectorAll("[data-nav-group-toggle]").forEach(function (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
    });
    var chevron = group.querySelector(".nav-chevron");
    if (chevron) chevron.classList.toggle("is-open", open);
  }

  function initNavigation(sidebar) {
    var current = document.body.dataset.demoNav;
    var home = sidebar.querySelector('[data-nav-id="assistant-home"]');
    if (!home) return;
    var notice = document.createElement("div");
    notice.className = "sidebar-notice";
    notice.setAttribute("role", "status");
    notice.hidden = true;
    sidebar.append(notice);
    var timer;
    function notify(text) {
      clearTimeout(timer);
      notice.textContent = text;
      notice.hidden = false;
      timer = setTimeout(function () { notice.hidden = true; }, 2000);
    }
    function select(item) {
      sidebar.querySelectorAll("nav .is-active, [aria-current=page]").forEach(function (other) {
        other.classList.remove("is-active");
        other.removeAttribute("aria-current");
      });
      if (!item) return;
      item.classList.add("is-active");
      item.setAttribute("aria-current", "page");
      var group = item.closest("[data-nav-group]");
      if (group) setGroupOpen(group, true);
    }
    var links = Array.from(sidebar.querySelectorAll("[data-nav-id]"));
    if (current) select(links.find(function (el) { return el.dataset.navId === current; }));
    sidebar.addEventListener("click", function (e) {
      var target = e.target.closest("a, button");
      if (!target) return;
      var id = target.dataset.navDefault;
      if (id) {
        sidebar.querySelector('[data-nav-id="' + id + '"]').click();
      } else if (target.hasAttribute("data-demo-action")) {
        select(target);
        notify((target.getAttribute("aria-label") || target.textContent.trim()) + " · 请在 MoreAI 客户端中使用");
      } else if (target.hasAttribute("data-nav-settings") && current !== "settings") {
        location.assign(target.dataset.destination);
      } else if (target.hasAttribute("data-pricing-buy")) {
        closeUserMenus(sidebar);
        notify("购买积分 · 请在 MoreAI 客户端中使用");
      } else if (target.hasAttribute("data-pricing-open") && current !== "pricing") {
        location.assign(sidebar.querySelector(".home-upgrade").dataset.destination);
      } else if (target === home && current === "assistant-home" && !new URLSearchParams(location.search).has("project") && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        select(home);
        if (!document.querySelector("[data-chat-open]")) document.querySelector(".home")?.scrollTo({top: 0});
      }
    });
    initProjects(sidebar, home, notify);
    initRecent(sidebar, notify);
  }

  function initRecent(sidebar, notify) {
    var section = sidebar.querySelector('[data-flyout-source="history"]');
    if (!section?.querySelector("[data-recent-count]")) return;
    var key = "moreai.demo.recent";
    var edits = {};
    try {
      var saved = JSON.parse(sessionStorage.getItem(key) || "{}");
      if (saved && typeof saved === "object") edits = saved;
    } catch (_) {}
    var list = section.querySelector(".nav-group-body");
    var count = section.querySelector("[data-recent-count]");
    var menu = document.createElement("div");
    menu.className = "sidebar-recent-menu";
    menu.setAttribute("popover", "auto");
    var active;
    function sync() {
      var size = list.querySelectorAll("a").length;
      count.textContent = "最近(" + size + ")";
      if (!size) list.textContent = "暂无对话";
      sidebar.dispatchEvent(new Event("sidebar-history-changed"));
    }
    function save(value) {
      var link = active.querySelector("a");
      edits[link.dataset.navId] = value;
      if (value === null) active.remove();
      else {
        link.querySelector(".nav-text").textContent = value;
        active.querySelector("button").setAttribute("aria-label", value + " 更多操作");
      }
      try { sessionStorage.setItem(key, JSON.stringify(edits)); } catch (_) {}
      sync();
    }
    function action(label, run) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "user-menu-sub-item";
      button.textContent = label;
      button.addEventListener("click", function () {
        menu.hidePopover();
        run(active.querySelector("a"));
      });
      menu.append(button);
    }
    action("重命名", function (link) {
      var input = document.createElement("input");
      input.className = "nav-project-name";
      input.maxLength = 60;
      input.setAttribute("aria-label", "对话名称");
      input.value = link.textContent.trim();
      var row = active;
      row.hidden = true;
      row.before(input);
      input.addEventListener("blur", function () { input.remove(); row.hidden = false; });
      input.addEventListener("keydown", function (event) {
        if (event.isComposing) return;
        if (event.key === "Enter" && input.value.trim()) save(input.value.trim());
        if (event.key === "Escape" || event.key === "Enter") input.blur();
      });
      input.select();
      input.focus();
    });
    action("分享", async function (link) {
      try {
        await navigator.clipboard.writeText(link.href);
        notify("已复制演示链接");
      } catch (_) { notify("请右键复制对话链接"); }
    });
    action("查看用量", function () { notify("演示对话暂无用量数据"); });
    action("删除", function () {
      if (window.confirm("从当前标签页的最近对话中移除这条记录？")) save(null);
    });
    section.append(menu);
    list.querySelectorAll("a").forEach(function (link) {
      var title = edits[link.dataset.navId];
      if (title === null) return link.remove();
      if (typeof title === "string") link.querySelector(".nav-text").textContent = title;
      var row = document.createElement("div");
      row.className = "nav-recent-entry";
      var more = document.createElement("button");
      more.type = "button";
      more.className = "nav-add";
      more.setAttribute("aria-label", link.textContent.trim() + " 更多操作");
      more.innerHTML = '<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><circle cx="2" cy="7" r="1"/><circle cx="7" cy="7" r="1"/><circle cx="12" cy="7" r="1"/></svg>';
      more.addEventListener("click", function () {
        active = row;
        var box = more.getBoundingClientRect();
        menu.showPopover();
        menu.style.left = Math.min(box.right + 4, innerWidth - menu.offsetWidth - 8) + "px";
        menu.style.top = Math.min(box.top, innerHeight - menu.offsetHeight - 8) + "px";
      });
      link.before(row);
      row.append(link, more);
    });
    sync();
  }

  function initProjects(sidebar, home, notify) {
    var group = sidebar.querySelector('[data-flyout-source="projects"]');
    if (!group) return;
    var list = group.querySelector(".nav-group-body");
    var add = group.querySelector("[data-project-add]");
    var sample = list.querySelector("[data-project]");
    if (!add || !sample) return;
    // Keep preview projects local to this browser tab.
    var key = "moreai.demo.projects";
    var names = [];
    try {
      var saved = JSON.parse(sessionStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) names = saved.filter(function (name) { return typeof name === "string"; });
    } catch (_) {}
    function mountProject(button, index) {
      var name = button.querySelector(".nav-text").textContent;
      button.title = name;
      var row = document.createElement("div");
      row.dataset.projectEntry = "";
      var chats = document.createElement("div");
      chats.dataset.projectChats = "";
      chats.hidden = true;
      var link = document.createElement("a");
      var destination = new URL(home.href);
      destination.searchParams.set("project", String(index));
      link.href = destination.href;
      link.className = "nav-item nav-sub";
      link.textContent = "新建对话";
      chats.append(link);
      var start = add.cloneNode(true);
      start.removeAttribute("data-project-add");
      start.title = "新建对话";
      start.setAttribute("aria-label", name + " · 新建对话");
      start.addEventListener("click", function () { link.click(); });
      button.before(row);
      row.append(button, start);
      row.after(chats);
      if (document.body.dataset.demoNav === "assistant-home" &&
          new URLSearchParams(location.search).get("project") === String(index)) {
        button.classList.add("is-active");
        chats.hidden = false;
        var heading = document.querySelector(".home-title");
        if (heading) heading.textContent = name;
      }
      button.setAttribute("aria-expanded", String(!chats.hidden));
      button.addEventListener("click", function () {
        chats.hidden = !chats.hidden;
        button.setAttribute("aria-expanded", String(!chats.hidden));
      });
    }
    function insert(name) {
      var button = sample.cloneNode(true);
      button.querySelector(".nav-text").textContent = name;
      list.prepend(button);
      mountProject(button, list.querySelectorAll("[data-project]").length - 1);
      group.querySelector("[data-project-count]").textContent = "项目列表(" + list.querySelectorAll("[data-project]").length + ")";
    }
    list.querySelectorAll("[data-project]").forEach(mountProject);
    names.forEach(insert);
    add.addEventListener("click", function () {
      setGroupOpen(group, true);
      var existing = list.querySelector("input");
      if (existing) return existing.focus();
      var input = document.createElement("input");
      input.className = "nav-project-name";
      input.placeholder = "项目名称，回车创建";
      input.setAttribute("aria-label", "项目名称");
      input.maxLength = 50;
      list.prepend(input);
      input.focus();
      input.addEventListener("blur", function () { input.remove(); });
      input.addEventListener("keydown", function (e) {
        if (e.isComposing) return;
        if (e.key === "Escape") return add.focus();
        var name = input.value.trim();
        if (e.key !== "Enter" || !name) return;
        e.preventDefault();
        insert(name);
        sidebar.dispatchEvent(new Event("sidebar-projects-changed"));
        names.push(name);
        try { sessionStorage.setItem(key, JSON.stringify(names)); } catch (_) {}
        add.focus();
        notify("已创建演示项目");
      });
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
    initNavigation(sidebar);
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
      var toggles = group.querySelectorAll("[data-nav-group-toggle]");
      if (!toggles.length) return;
      group.dataset.navGroupReady = "1";
      setGroupOpen(group, !group.classList.contains("is-closed"));
      toggles.forEach(function (toggle) {
        toggle.addEventListener("click", function () {
          if (group.dataset.section === "apps" && group.closest(".is-collapsed")) {
            group.querySelector('[data-nav-id="inspire"]').click();
            return;
          }
          setGroupOpen(group, group.classList.contains("is-closed"));
        });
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
