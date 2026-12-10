/* MoreAI market browse: experts / skills / connectors. No install APIs. */
(function (global) {
  var TABS = [
    { id: "experts", label: "专家" },
    { id: "skills", label: "技能" },
    { id: "connectors", label: "连接器" },
  ];
  var SORTS = [
    { id: "comprehensive", label: "综合" },
    { id: "hot", label: "最热" },
    { id: "latest", label: "最新" },
  ];
  var ICON_YOU =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';

  function toast(root, text) {
    var el = root.querySelector("[data-market-toast]");
    if (!el) return;
    el.textContent = text;
    el.classList.add("is-on");
    clearTimeout(el.__t);
    el.__t = setTimeout(function () {
      el.classList.remove("is-on");
    }, 1600);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mount(root, data) {
    if (!root || !data) return null;
    var assetBase = root.getAttribute("data-asset-base") || "";
    function assetUrl(path) {
      if (!path) return "";
      if (/^(https?:|data:|blob:|\/)/.test(path)) return path;
      return assetBase + path;
    }
    var params = new URLSearchParams(location.search);
    var state = {
      tab: params.get("tab") || "experts",
      query: "",
      kind: "expert",
      sort: "comprehensive",
      category: "",
      preview: null,
    };
    if (["experts", "skills", "connectors"].indexOf(state.tab) < 0) state.tab = "experts";

    var grid = root.querySelector("[data-market-grid]");
    var scenes = root.querySelector("[data-market-scenes]");
    var toolbar = root.querySelector("[data-expert-toolbar]");
    var categories = root.querySelector("[data-market-categories]");
    var empty = root.querySelector("[data-market-empty]");
    var dialog = root.querySelector("[data-market-dialog]");
    var search = root.querySelector("[data-market-search]");
    var libraryBtn = root.querySelector("[data-market-library]");
    var createBtn = root.querySelector("[data-market-create]");

    function list() {
      var bag = data[state.tab] || [];
      var q = state.query.trim().toLowerCase();
      var items = bag.filter(function (item) {
        if (state.tab === "experts" && state.kind && item.kind && item.kind !== state.kind) return false;
        if (state.tab === "experts" && state.category && item.category && item.category !== state.category) return false;
        if (!q) return true;
        var hay = [item.title, item.alias, item.summary, item.description, (item.tags || []).join(" ")].join(" ").toLowerCase();
        return hay.indexOf(q) >= 0;
      });
      if (state.tab === "experts" && state.sort === "latest") items = items.slice().reverse();
      if (state.tab === "experts" && state.sort === "hot") {
        items = items.slice().sort(function (a, b) {
          return (b.hot || 0) - (a.hot || 0);
        });
      }
      return items;
    }

    function searchPlaceholder() {
      if (state.tab === "experts") return "搜索专家职称或描述";
      if (state.tab === "skills") return "搜索技能";
      return "搜索连接器";
    }

    function emptyCopy() {
      var q = state.query.trim();
      if (q) return "未找到相关内容";
      if (state.tab === "experts") return state.kind === "team" ? "暂无专家团" : "暂无专家";
      if (state.tab === "skills") return "暂无技能";
      return "暂无连接器";
    }

    function renderScenes() {
      if (!scenes) return;
      var show = state.tab === "experts" && !state.query.trim() && data.scenes && data.scenes.length;
      scenes.hidden = !show;
      if (!show) return;
      scenes.innerHTML =
        '<div class="market-scenes-track" data-scenes-track>' +
        data.scenes
          .map(function (scene) {
            var entries = (scene.entries || [])
              .map(function (entry) {
                return (
                  "<li><button type=\"button\" data-preview=\"" +
                  escapeHtml(entry.id) +
                  "\"><span>" +
                  escapeHtml(entry.title) +
                  "</span>" +
                  ICON_YOU +
                  "</button></li>"
                );
              })
              .join("");
            return (
              '<article class="market-scene-card">' +
              '<div class="market-scene-cover">' +
              (scene.cover
                ? '<img src="' + escapeHtml(assetUrl(scene.cover)) + '" alt="" loading="lazy">'
                : "") +
              "<strong>" +
              escapeHtml(scene.name) +
              "</strong></div>" +
              '<ul class="market-scene-list">' +
              entries +
              "</ul></article>"
            );
          })
          .join("") +
        "</div>";
    }

    function renderToolbar() {
      if (!toolbar) return;
      toolbar.hidden = state.tab !== "experts";
      if (state.tab !== "experts") return;
      var counts = { expert: 0, team: 0 };
      (data.experts || []).forEach(function (item) {
        if (item.kind === "team") counts.team += 1;
        else counts.expert += 1;
      });
      toolbar.innerHTML =
        '<div class="market-kind-tabs" role="tablist" aria-label="专家类型">' +
        '<button type="button" class="market-kind' +
        (state.kind === "expert" ? " is-on" : "") +
        '" data-kind="expert">专家（' +
        counts.expert +
        "）</button>" +
        '<button type="button" class="market-kind' +
        (state.kind === "team" ? " is-on" : "") +
        '" data-kind="team">专家团（' +
        counts.team +
        "）</button></div>" +
        '<div class="market-sort" role="tablist" aria-label="专家排序">' +
        SORTS.map(function (s) {
          return (
            '<button type="button"' +
            (state.sort === s.id ? ' class="is-on"' : "") +
            ' data-sort="' +
            s.id +
            '">' +
            s.label +
            "</button>"
          );
        }).join("") +
        "</div>";
    }

    function renderCategories() {
      if (!categories) return;
      var show = state.tab === "experts" && !state.query.trim();
      categories.hidden = !show;
      if (!show) return;
      var cats = data.categories || [{ id: "", label: "全部" }];
      categories.innerHTML = cats
        .map(function (c) {
          return (
            '<button type="button" class="market-chip' +
            (state.category === c.id ? " is-on" : "") +
            '" data-cat="' +
            escapeHtml(c.id) +
            '">' +
            escapeHtml(c.label) +
            "</button>"
          );
        })
        .join("");
    }

    function iconHtml(item) {
      if (item.iconUrl) return '<img src="' + escapeHtml(item.iconUrl) + '" alt="">';
      return escapeHtml(item.iconText || item.title.slice(0, 1));
    }

    function renderGrid() {
      var items = list();
      if (empty) {
        empty.hidden = items.length > 0;
        empty.textContent = emptyCopy();
      }
      if (!grid) return;
      grid.hidden = items.length === 0;
      var actionLabel = state.tab === "experts" ? "召唤" : "添加";
      grid.innerHTML = items
        .map(function (item) {
          var tags = (item.tags || [])
            .slice(0, 3)
            .map(function (tag) {
              return '<span class="market-card-tag" title="' + escapeHtml(tag) + '">' + escapeHtml(tag) + "</span>";
            })
            .join("");
          return (
            '<article class="market-card" data-preview="' +
            escapeHtml(item.id) +
            '" tabindex="0">' +
            '<div class="market-card-top">' +
            '<span class="market-card-icon">' +
            iconHtml(item) +
            "</span>" +
            '<span class="market-card-text"><strong>' +
            escapeHtml(item.title) +
            "</strong>" +
            (item.alias ? '<span class="market-card-alias">' + escapeHtml(item.alias) + "</span>" : "") +
            '<p class="market-card-desc">' +
            escapeHtml(item.description || item.summary || "") +
            "</p></span></div>" +
            '<p class="market-card-summary">' +
            escapeHtml(item.summary || item.description || "") +
            "</p>" +
            (tags ? '<div class="market-card-tags">' + tags + "</div>" : "") +
            '<button type="button" class="market-card-action" data-add="' +
            escapeHtml(item.id) +
            '">' +
            actionLabel +
            "</button></article>"
          );
        })
        .join("");
    }

    function findItem(id) {
      var bags = ["experts", "skills", "connectors"];
      for (var t = 0; t < bags.length; t++) {
        var bag = data[bags[t]] || [];
        for (var i = 0; i < bag.length; i++) if (bag[i].id === id) return bag[i];
      }
      return null;
    }

    function openPreview(id) {
      var item = findItem(id);
      state.preview = item;
      if (!dialog || !item) return;
      dialog.hidden = false;
      var icon = dialog.querySelector("[data-preview-icon]");
      var title = dialog.querySelector("[data-preview-title]");
      var alias = dialog.querySelector("[data-preview-alias]");
      var desc = dialog.querySelector("[data-preview-desc]");
      var tags = dialog.querySelector("[data-preview-tags]");
      var primary = dialog.querySelector("[data-market-add-preview]");
      if (icon) icon.innerHTML = iconHtml(item);
      if (title) title.textContent = item.title;
      if (alias) {
        alias.hidden = !item.alias;
        alias.textContent = item.alias || "";
      }
      if (desc) desc.textContent = item.description || item.summary || "";
      if (tags) {
        tags.innerHTML = (item.tags || [])
          .map(function (tag) {
            return '<span class="market-card-tag">' + escapeHtml(tag) + "</span>";
          })
          .join("");
      }
      if (primary) primary.textContent = state.tab === "experts" || item.kind ? "召唤" : "添加";
    }

    function closePreview() {
      state.preview = null;
      if (dialog) dialog.hidden = true;
    }

    function syncChrome() {
      root.setAttribute("data-tab", state.tab);
      root.querySelectorAll("[data-market-tab]").forEach(function (btn) {
        var on = btn.getAttribute("data-market-tab") === state.tab;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (search) {
        search.placeholder = searchPlaceholder();
        search.setAttribute("aria-label", search.placeholder);
      }
      if (libraryBtn) {
        libraryBtn.hidden = state.tab === "connectors";
        libraryBtn.textContent = state.tab === "skills" ? "已安装技能" : "我的专家";
      }
      if (createBtn) createBtn.hidden = state.tab !== "skills";
    }

    function syncUrl() {
      try {
        var url = new URL(location.href);
        url.searchParams.set("tab", state.tab);
        history.replaceState(null, "", url);
      } catch (e) {}
    }

    function render() {
      syncChrome();
      renderScenes();
      renderToolbar();
      renderCategories();
      renderGrid();
      syncUrl();
    }

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-market-tab]");
      if (tab && root.contains(tab)) {
        state.tab = tab.getAttribute("data-market-tab");
        state.category = "";
        state.kind = "expert";
        render();
        return;
      }
      var kind = e.target.closest("[data-kind]");
      if (kind && root.contains(kind)) {
        state.kind = kind.getAttribute("data-kind");
        state.category = "";
        render();
        return;
      }
      var sort = e.target.closest("[data-sort]");
      if (sort && root.contains(sort)) {
        state.sort = sort.getAttribute("data-sort");
        render();
        return;
      }
      var cat = e.target.closest("[data-cat]");
      if (cat && root.contains(cat)) {
        state.category = cat.getAttribute("data-cat") || "";
        render();
        return;
      }
      var add = e.target.closest("[data-add]");
      if (add && root.contains(add)) {
        e.preventDefault();
        e.stopPropagation();
        toast(root, state.tab === "experts" ? "召唤仅为示意，不跳转对话" : "添加仅为示意，不接安装接口");
        return;
      }
      if (e.target.closest("[data-market-library]")) {
        toast(root, "我的库仅为示意");
        return;
      }
      if (e.target.closest("[data-market-create]")) {
        toast(root, "添加技能仅为示意");
        return;
      }
      var card = e.target.closest("[data-preview]");
      if (card && root.contains(card) && !e.target.closest("[data-add]")) {
        openPreview(card.getAttribute("data-preview"));
        return;
      }
      if (e.target.closest("[data-market-close]") || e.target === dialog) {
        closePreview();
        return;
      }
      if (e.target.closest("[data-market-add-preview]") && state.preview) {
        toast(root, state.tab === "experts" ? "召唤仅为示意，不跳转对话" : "添加仅为示意，不接安装接口");
        closePreview();
      }
    });

    root.addEventListener("keydown", function (e) {
      var card = e.target.closest(".market-card[data-preview]");
      if (card && root.contains(card) && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openPreview(card.getAttribute("data-preview"));
      }
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value || "";
        render();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.preview) closePreview();
    });

    // Keep unused TABS reference for clarity / future labels
    void TABS;
    if (dialog) {
      var closeBtn = dialog.querySelector("[data-market-close]");
      if (closeBtn && !closeBtn.querySelector("svg")) closeBtn.innerHTML = ICON_CLOSE;
    }

    render();
    return { render: render, openPreview: openPreview };
  }

  global.MoreAIMarket = { mount: mount };
})(typeof window !== "undefined" ? window : this);
