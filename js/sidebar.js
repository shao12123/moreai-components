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
    });
    var collapse = sidebar.querySelector("[data-sidebar-collapse]");
    if (collapse) collapse.setAttribute("aria-label", maiText("sidebar.collapse", "收起侧栏", sidebar));
    var nav = sidebar.querySelector("nav");
    if (nav) nav.setAttribute("aria-label", maiText("sidebar.nav", "主导航", sidebar));
    var history = sidebar.querySelector('[data-collapsed-flyout="history"]');
    if (history) {
      var historyLabel = maiText("sidebar.recent", "最近", sidebar);
      history.setAttribute("aria-label", historyLabel);
    }
    var projects = sidebar.querySelector('[data-collapsed-flyout="projects"]');
    if (projects) projects.setAttribute("aria-label", maiText("sidebar.projects", "项目列表", sidebar));
    var toggle = sidebar.querySelector("[data-mobile-nav]");
    if (toggle) {
      toggle.setAttribute("aria-label", maiText("sidebar.nav", "主导航", sidebar));
      sidebar.querySelector("[data-user-menu-trigger]").setAttribute("aria-label", maiText("sidebar.account", "个人中心", sidebar));
      sidebar.querySelectorAll(".sidebar-sheet").forEach(function (sheet) {
        var label = sheet.dataset.panel === "nav" ? maiText("sidebar.nav", "主导航", sidebar) : maiText("sidebar.account", "个人中心", sidebar);
        sheet.setAttribute("aria-label", label);
        sheet.querySelector("strong").textContent = label;
        sheet.querySelector("[data-sheet-close]").setAttribute("aria-label", maiText("dialog.close", "关闭", sidebar));
      });
    }
    var account = sidebar.querySelector(".user-menu");
    if (account) account.setAttribute("aria-label", maiText("sidebar.account", "个人中心", sidebar));
  }

  function refreshSidebarCopy() {
    document.querySelectorAll("[data-sidebar]").forEach(applySidebarLabels);
    document.querySelectorAll("[data-sidebar-empty]").forEach(function (el) {
      el.textContent = el.closest('[data-flyout-panel="projects"]') ? "暂无项目" : maiText("sidebar.empty", "暂无内容", el);
    });
  }

  function setCollapsed(sidebar, collapsed, reason) {
    if (!sidebar) return;
    var before = sidebar.getAttribute("data-state");
    sidebar.classList.toggle("is-collapsed", collapsed && !sidebar.hasAttribute("data-compact"));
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
    if (reason && before !== sidebar.dataset.state) sidebar.dispatchEvent(new CustomEvent("sidebar-state-change", { bubbles: true, detail: { state: sidebar.dataset.state, reason: reason } }));
  }

  function closeUserMenus(root) {
    (root || document).querySelectorAll("[data-user-menu].is-open, .user-menu.is-open").forEach(function (el) {
      el.classList.remove("is-open");
      if (el.hasAttribute("data-user-menu")) {
        el.querySelector(".sidebar-sheet[open]")?.close();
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
    panel.setAttribute("data-mai-toolbar-overlay", "");
    panel.setAttribute("role", "menu");
    panel.setAttribute("data-flyout-panel", sourceKey);
    var list = document.createElement("ul");
    list.className = "sidebar-flyout-list";
    if (source) {
      source.querySelectorAll(sourceKey === "projects" ? "[data-project]" : "[data-nav-id]").forEach(function (item) {
        var li = document.createElement("li");
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sidebar-flyout-item" + (item.classList.contains("is-active") ? " is-on" : "");
        btn.setAttribute("role", "menuitem");
        btn.textContent = (item.querySelector(".nav-text") || item).textContent.trim();
        btn.disabled = item.disabled || item.getAttribute("aria-disabled") === "true";
        btn.addEventListener("click", function () {
          if (sidebar.hasAttribute("data-toolbar-managed")) {
            item.click();
          } else if (item.hasAttribute("data-project")) {
            item.parentElement.querySelector("[data-project-chat]").click();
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
      if (sidebar.hasAttribute("data-toolbar-managed")) {
        empty.textContent = source?.querySelector('[data-toolbar-text]')?.textContent || maiText("sidebar.empty", "暂无内容", sidebar);
      } else {
        empty.setAttribute("data-sidebar-empty", "");
        empty.textContent = sourceKey === "projects" ? "暂无项目" : maiText("sidebar.empty", "暂无内容", sidebar);
      }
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
      if (!id || trigger.dataset.sidebarFlyoutReady) return;
      trigger.dataset.sidebarFlyoutReady = "1";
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
        clearFlyoutTimers();
        trigger.classList.remove("is-flyout-open");
        trigger.setAttribute("aria-expanded", "false");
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

  function setGroupOpen(group, open, reason) {
    group.classList.toggle("is-closed", !open);
    group.querySelectorAll("[data-nav-group-toggle]").forEach(function (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
    });
    var chevron = group.querySelector(".nav-chevron");
    if (chevron) chevron.classList.toggle("is-open", open);
    if (reason === "user") group.dispatchEvent(new CustomEvent("sidebar-group-change", { bubbles: true, detail: { id: group.dataset.toolbarGroup || group.dataset.section || group.dataset.flyoutSource, expanded: open } }));
  }

  function initNavigation(sidebar) {
    if (sidebar.hasAttribute("data-toolbar-managed")) return;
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
    initRecent(sidebar, notify);
    initProjects(sidebar, home, notify);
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
      active = Array.from(list.querySelectorAll("a")).find(function (a) {
        return a.dataset.navId === link.dataset.navId;
      }).parentElement;
      link = active.querySelector("a");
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
      link.before(row);
      row.append(link, more);
    });
    sidebar.addEventListener("click", function (event) {
      var more = event.target.closest(".nav-recent-entry > .nav-add");
      if (!more) return;
      active = more.parentElement;
      var box = more.getBoundingClientRect();
      menu.showPopover();
      menu.style.left = Math.min(box.right + 4, innerWidth - menu.offsetWidth - 8) + "px";
      menu.style.top = Math.min(box.top, innerHeight - menu.offsetHeight - 8) + "px";
    });
    sync();
  }

  // Keep stable project IDs across edits, including projects saved by older demos.
  function projectStore(sample) {
    var key = "moreai.demo.projects";
    var items = Array.from(sample.querySelectorAll("[data-project] .nav-text"), function (label, index) {
      return { id: String(index), title: label.textContent, description: "" };
    });
    try {
      var saved = JSON.parse(sessionStorage.getItem(key) || "null");
      if (Array.isArray(saved)) {
        var offset = items.length;
        saved.forEach(function (name, i) {
          if (typeof name === "string") items.unshift({ id: String(offset + i), title: name, description: "" });
        });
      } else if (Array.isArray(saved?.items)) {
        items = saved.items;
      }
    } catch (_) {}
    return {
      items: items,
      save: function () {
        try { sessionStorage.setItem(key, JSON.stringify({items: items})); } catch (_) {}
      }
    };
  }

  function projectDialog(mode, project, confirm) {
    var dialog = document.createElement("dialog");
    dialog.className = "sidebar-project-dialog";
    dialog.setAttribute("data-mai-toolbar-overlay", "");
    dialog.dataset.mode = mode;
    var labels = {
      create: ["新建项目", "创建并进入"],
      rename: ["编辑标题", "确认"],
      delete: ["删除项目", "确认删除"],
      detail: ["项目详情", "新建对话"]
    }[mode];
    dialog.setAttribute("aria-label", labels[0]);
    dialog.innerHTML = '<form><h2></h2><div class="project-fields"></div><footer><button type="button">取消</button><button type="submit"></button></footer></form>';
    var form = dialog.querySelector("form");
    var fields = form.querySelector(".project-fields");
    var submit = form.querySelector('[type="submit"]');
    form.querySelector("h2").textContent = labels[0];
    submit.textContent = labels[1];
    form.querySelector('[type="button"]').onclick = function () { dialog.close(); };
    var input;
    var description;
    if (mode === "create" || mode === "rename") {
      var label = document.createElement("label");
      label.textContent = mode === "create" ? "项目名称" : "请输入新标题";
      input = document.createElement("input");
      input.className = "nav-project-name";
      input.placeholder = "例如：Q4 增长方案";
      input.value = project?.title || "";
      input.maxLength = 50;
      input.autofocus = true;
      label.append(input);
      fields.append(label);
      if (mode === "create") {
        var desc = document.createElement("label");
        desc.textContent = "说明（可选）";
        description = document.createElement("textarea");
        description.placeholder = "项目用途说明";
        desc.append(description);
        fields.append(desc);
      }
      input.oninput = function () {
        submit.disabled = !input.value.trim() || input.value.trim() === project?.title;
      };
      input.oninput();
    } else {
      var title = document.createElement("strong");
      title.textContent = project.title;
      var info = document.createElement("p");
      info.textContent = mode === "delete" ? "此操作将删除当前演示项目，且无法撤销。请确认以继续。" : project.description || "暂无项目说明";
      fields.append(title, info);
    }
    form.onsubmit = function (event) {
      event.preventDefault();
      if (submit.disabled) return;
      dialog.close();
      confirm(input?.value.trim(), description?.value.trim());
    };
    dialog.addEventListener("close", function () { dialog.remove(); }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    input?.select();
  }

  function initProjects(sidebar, home, notify) {
    var group = sidebar.querySelector('[data-flyout-source="projects"]');
    if (!group) return;
    var list = group.querySelector(".nav-group-body");
    var add = group.querySelector("[data-project-add]");
    var sample = list.querySelector("[data-project]");
    if (!add || !sample) return;
    var store = projectStore(list);
    var items = store.items;
    var current = document.body.dataset.demoNav;
    var active = current === "assistant-home" ? new URLSearchParams(location.search).get("project") : null;
    var historyList = sidebar.querySelector('[data-flyout-source="history"] .nav-group-body');
    var expanded = new Set([active ?? items[0]?.id]);
    var liveChat;
    var projectTrigger = sidebar.querySelector('[data-collapsed-flyout="projects"]');
    projectTrigger?.classList.toggle("is-active", items.some(function (item) { return item.id === active; }));
    var menu = document.createElement("div");
    menu.className = "sidebar-recent-menu project-actions";
    menu.setAttribute("popover", "auto");
    sidebar.append(menu);

    function enter(project) {
      var destination = new URL(home.href);
      destination.searchParams.set("project", project.id);
      location.assign(destination.href);
    }

    function actionButton(label, path) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "nav-add";
      button.setAttribute("aria-label", label);
      button.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
      return button;
    }

    function openMenu(button, project) {
      menu.replaceChildren();
      function option(label, mode, path) {
        var item = actionButton(label, path);
        item.className = "user-menu-sub-item";
        item.dataset.projectAction = mode;
        item.append(label);
        item.onclick = function () {
          menu.hidePopover();
          projectDialog(mode, project, function (title) {
            if (mode === "detail") return enter(project);
            if (mode === "rename") project.title = title;
            else items.splice(items.indexOf(project), 1);
            store.save();
            if (mode === "delete" && active === project.id) return location.assign(home.href);
            render();
            notify(mode === "rename" ? "已修改项目名称" : "已删除项目");
          });
        };
        menu.append(item);
      }
      option("项目详情", "detail", "M7 3H2v11h11V9M9 2h5v5M14 2 7 9");
      option("重命名", "rename", "M2 14l3-1 9-9-2-2-9 9-1 3ZM10 4l2 2");
      option("删除", "delete", "M2 4h12M6 4V2h4v2M4 4l1 10h6l1-10M7 7v4M9 7v4");
      var rect = button.getBoundingClientRect();
      menu.showPopover();
      menu.style.left = Math.max(8, Math.min(rect.left - menu.offsetWidth / 2, innerWidth - menu.offsetWidth - 8)) + "px";
      menu.style.top = (rect.bottom + menu.offsetHeight + 8 > innerHeight ? rect.top - menu.offsetHeight - 2 : rect.bottom + 2) + "px";
      menu.querySelector("button").focus();
    }

    function render() {
      list.replaceChildren();
      group.querySelector("[data-project-count]").textContent = "项目列表(" + items.length + ")";
      if (!items.length) {
        var empty = document.createElement("div");
        empty.className = "nav-project-empty";
        empty.textContent = "暂无项目";
        list.append(empty);
      }
      items.forEach(function (project) {
        var row = document.createElement("div");
        row.dataset.projectEntry = project.id;
        var button = sample.cloneNode(true);
        button.querySelector(".nav-text").textContent = project.title;
        var chats = document.createElement("div");
        chats.dataset.projectChats = "";
        if (liveChat && liveChat.id === project.id) {
          var session = document.createElement("button");
          session.type = "button";
          session.className = "nav-item nav-sub";
          var label = document.createElement("span");
          label.className = "nav-text";
          label.textContent = liveChat.title;
          session.append(label);
          session.onclick = liveChat.open;
          chats.append(session);
        }
        // The two demo conversations belong to the first fixture.
        if (project.id === "0" && historyList) {
          historyList.querySelectorAll(".nav-recent-entry").forEach(function (source) {
            var copy = source.cloneNode(true);
            chats.append(copy);
            if (copy.querySelector('[aria-current="page"]')) expanded.add(project.id);
          });
        }
        if (!chats.childElementCount) chats.textContent = "还没有对话";
        function sync() {
          chats.hidden = !expanded.has(project.id);
          button.setAttribute("aria-expanded", String(!chats.hidden));
        }
        button.onclick = function () {
          if (expanded.has(project.id)) expanded.delete(project.id);
          else expanded.add(project.id);
          sync();
        };
        sync();
        var start = actionButton("新建对话", "M8 3H3a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1V8M6 10l.5-2.5 6-6 2 2-6 6L6 10Z");
        start.dataset.projectChat = "";
        start.setAttribute("aria-label", project.title + " 新建对话");
        start.onclick = function () { enter(project); };
        var more = actionButton("更多操作", "M3 8h.1M8 8h.1M13 8h.1");
        more.querySelector("svg").setAttribute("stroke-width", "2.4");
        more.setAttribute("aria-label", project.title + " 更多操作");
        more.setAttribute("aria-haspopup", "true");
        more.onclick = function () { openMenu(more, project); };
        if (project.id === active) {
          home.classList.remove("is-active");
          home.removeAttribute("aria-current");
          button.classList.add("is-active");
          button.setAttribute("aria-current", "page");
          var heading = document.querySelector(".home-title");
          if (heading) heading.textContent = project.title;
        }
        row.append(button, start, more);
        list.append(row, chats);
      });
      sidebar.dispatchEvent(new CustomEvent("sidebar-projects-changed", { bubbles: true, detail: items }));
    }
    sidebar.addEventListener("sidebar-history-changed", render);
    sidebar.addEventListener("sidebar-project-chat", function (event) {
      liveChat = event.detail;
      if (liveChat) expanded.add(liveChat.id);
      render();
    });
    function createProject(onCreated) {
      projectDialog("create", null, function (title, description) {
        var project = { id: crypto.randomUUID(), title: title, description: description };
        items.unshift(project);
        store.save();
        expanded.add(project.id);
        setGroupOpen(group, true);
        render();
        if (onCreated) onCreated(project);
        else if (current) enter(project);
      });
    }
    add.onclick = function () { createProject(); };
    sidebar.addEventListener("sidebar-create-project", function (event) { createProject(event.detail); });
    render();
  }

  // 桌面和小屏共用原有导航、账户节点，切换时保留分组、项目和桌面收起状态。
  var compactScreen = window.matchMedia("(width < 560px)");
  var tabletScreen = window.matchMedia("(560px <= width < 1024px)");
  var desktopState = new WeakMap();

  function syncCompact(sidebar) {
    // 已提供 #mobile 抽屉的应用壳保留其独立导航入口。
    if (sidebar.closest("mai-app-shell")?.querySelector("#mobile")) return;
    var compact = compactScreen.matches;
    var wasCompact = sidebar.hasAttribute("data-compact");
    var tablet = tabletScreen.matches;
    if (wasCompact === compact && sidebar.hasAttribute("data-tablet") === tablet) return;
    var nav = sidebar.querySelector("nav");
    var account = sidebar.querySelector(".user-menu");
    var user = sidebar.querySelector("[data-user-menu-trigger]");
    if (!nav || !account || !user) return;
    var calendar = sidebar.querySelector(".nav-calendar");
    // 自动收起不覆盖用户在桌面选择的展开状态。
    if (!desktopState.has(sidebar)) desktopState.set(sidebar, sidebar.dataset.state);
    var collapsed = tablet || desktopState.get(sidebar) === "collapsed";
    if (!compact && !tablet) desktopState.delete(sidebar);
    closeUserMenus(sidebar);
    sidebar.toggleAttribute("data-tablet", tablet);
    sidebar.toggleAttribute("data-compact", compact);
    if (compact) {
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.dataset.mobileNav = "";
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-haspopup", "dialog");
      toggle.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14"/></svg>';
      nav.before(toggle);
      var sheet = wrapSheet(nav, toggle, "nav");
      if (calendar) sheet.querySelector("[data-sheet-close]").before(calendar);
      toggle.onclick = function () {
        toggle.setAttribute("aria-expanded", "true");
        sheet.showModal();
      };
      user.setAttribute("aria-haspopup", "dialog");
      wrapSheet(account, user, "account");
    } else if (wasCompact) {
      if (calendar) user.after(calendar);
      sidebar.querySelectorAll(".sidebar-sheet").forEach(function (sheet) {
        if (sheet.open) sheet.close();
        sheet.replaceWith(sheet.querySelector("nav, .user-menu"));
      });
      sidebar.querySelector("[data-mobile-nav]").remove();
      user.setAttribute("aria-haspopup", "menu");
      user.removeAttribute("aria-label");
    }
    setCollapsed(sidebar, collapsed, "responsive");
  }

  function wrapSheet(content, trigger, panel) {
    var sheet = document.createElement("dialog");
    sheet.className = "sidebar-sheet";
    sheet.dataset.panel = panel;
    sheet.innerHTML = '<header><strong></strong><button type="button" data-sheet-close autofocus><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></header>';
    content.before(sheet);
    sheet.append(content);
    sheet.querySelector("button").onclick = function () { sheet.close(); };
    sheet.addEventListener("click", function (event) {
      if (event.target === sheet || event.target.closest("a[href], [data-destination], [data-demo-action]")) sheet.close();
    });
    sheet.onclose = function () {
      if (!sheet.isConnected || sheet.open) return;
      trigger.setAttribute("aria-expanded", "false");
      if (panel === "account") closeUserMenus(closestSidebar(sheet));
    };
    return sheet;
  }

  [compactScreen, tabletScreen].forEach(function (query) {
    query.addEventListener("change", function () {
      document.querySelectorAll("mai-toolbar [data-sidebar]").forEach(syncCompact);
    });
  });

  function initSidebar(sidebar) {
    if (!sidebar) return;
    if (sidebar.dataset.sidebarReady === "1") {
      bindNavGroups(sidebar);
      initCollapsedFlyouts(sidebar);
      bindUserSubmenus(sidebar.querySelector(".user-menu"));
      if (sidebar.closest("mai-toolbar")) syncCompact(sidebar);
      applySidebarLabels(sidebar);
      return;
    }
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
        setCollapsed(sidebar, true, "user");
      });
    }
    if (expandBtn) {
      expandBtn.addEventListener("click", function () {
        closeAllFlyouts();
        setCollapsed(sidebar, false, "user");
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
        setCollapsed(sidebar, false, "user");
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
    if (sidebar.closest("mai-toolbar")) syncCompact(sidebar);

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !menu.classList.contains("is-open");
      closeUserMenus();
      if (open) {
        userWrap.classList.add("is-open");
        menu.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        menu.closest(".sidebar-sheet")?.showModal();
      }
    });

    bindUserSubmenus(menu);
  }

  function bindUserSubmenus(menu) {
    if (!menu) return;
    menu.querySelectorAll("[data-user-submenu]").forEach(function (row) {
      if (row.dataset.toolbarSubmenuReady) return;
      row.dataset.toolbarSubmenuReady = "1";
      function toggleSub(e) {
        if (row.getAttribute("aria-disabled") === "true" || e.target.closest(".user-menu-sub")) return;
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
      if (btn.dataset.sidebarValueReady) return;
      btn.dataset.sidebarValueReady = "1";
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
          if (!group.closest("[data-toolbar-managed]") && group.dataset.section === "apps" && group.closest(".is-collapsed")) {
            group.querySelector('[data-nav-id="inspire"]').click();
            return;
          }
          setGroupOpen(group, group.classList.contains("is-closed"), "user");
        });
      });
    });
  }

  function boot() {
    // 原子分组演示不依赖整栏；先绑上
    bindNavGroups(document);
    // 页面上还有未展开的 data-partial 时，交给 js/partials.js 插入后再 init
    if (document.querySelector("[data-partial]")) return;
    document.querySelectorAll("[data-sidebar]").forEach(function (sidebar) { if (!sidebar.closest('mai-toolbar[mode="app"]')) initSidebar(sidebar); });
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
    destroy: function (sidebar) {
      closeUserMenus(sidebar);
      sidebar.querySelectorAll('.sidebar-sheet[open]').forEach(function (sheet) { sheet.close(); });
      sidebar.dispatchEvent(new Event('sidebar-projects-changed'));
      sidebar.dispatchEvent(new Event('sidebar-history-changed'));
    },
    projectStore: projectStore,
    projectDialog: projectDialog,
    setCollapsed: setCollapsed,
    bindNavGroups: bindNavGroups,
    closeUserMenus: closeUserMenus,
    closeAllFlyouts: closeAllFlyouts,
  };
})();
