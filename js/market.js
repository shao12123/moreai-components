/* MoreAI market browse: experts / skills / connectors. No install APIs. */
(function (global) {
  var SORTS = [
    { id: "comprehensive", label: "推荐" },
    { id: "hot", label: "最热" },
    { id: "latest", label: "最新" },
  ];
  var ICON_YOU =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';
  var ICON_PLUS =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  var ICON_ARROW_OUT =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_PIN =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 8.8a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" stroke="currentColor" stroke-width="1.4"/><path d="M8 14.5s4.5-3.2 4.5-7A4.5 4.5 0 1 0 3.5 7.5c0 3.8 4.5 7 4.5 7Z" stroke="currentColor" stroke-width="1.4"/></svg>';
  var ICON_BULB =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6.2 11.5h3.6M6.6 13h2.8M8 2.5a3.8 3.8 0 0 0-2.2 6.9c.4.3.7.8.7 1.3v.3h3v-.3c0-.5.3-1 .7-1.3A3.8 3.8 0 0 0 8 2.5Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SHUFFLE =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12.5 3.5H10l-2.2 3M3.5 3.5h2.2L8 6.8m0 2.4 2.2 3.1H12.5M3.5 12.5h2.2L8 9.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 3.5 14 5l-1.5 1.5M12.5 10.5 14 12l-1.5 1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_AGENT =
    '<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect width="48" height="48" rx="12" fill="#3370FF"/><path d="M24 12c6.6 0 12 5.4 12 12v2.2c0 1.2-.7 2.3-1.8 2.8L30 31.2v2.3c0 1.1-.9 2-2 2h-8c-1.1 0-2-.9-2-2v-2.3l-4.2-2.2c-1.1-.5-1.8-1.6-1.8-2.8V24c0-6.6 5.4-12 12-12Z" fill="#fff" opacity=".92"/><circle cx="19.5" cy="23.5" r="2" fill="#3370FF"/><circle cx="28.5" cy="23.5" r="2" fill="#3370FF"/></svg>';

  function toast(root, text) {
    var el = root.querySelector("mai-toast[data-market-toast], [data-market-toast]");
    if (!el) return;
    if (typeof el.show === "function") {
      el.show(text);
      return;
    }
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
      skillCategory: "",
      featuredSeed: 0,
      preview: null,
      previewKind: null,
    };
    if (["experts", "skills", "connectors"].indexOf(state.tab) < 0) state.tab = "experts";

    var grid = root.querySelector("[data-market-grid]");
    var scenes = root.querySelector("[data-market-scenes]");
    var featured = root.querySelector("[data-market-featured]");
    var recommend = root.querySelector("[data-market-recommend]");
    var toolbar = root.querySelector("[data-expert-toolbar]");
    var categories = root.querySelector("[data-market-categories]");
    var empty = root.querySelector("[data-market-empty]");
    var dialog = root.querySelector("[data-market-dialog]");
    var dialogCard = root.querySelector("[data-market-dialog-card]");
    var search = root.querySelector("[data-market-search]");
    var libraryBtn = root.querySelector("[data-market-library]");
    var createBtn = root.querySelector("[data-market-create]");
    var customBtn = root.querySelector("[data-market-custom]");

    function bag() {
      if (state.tab === "experts") return data.experts || [];
      if (state.tab === "skills") return data.skills || [];
      return data.connectors || [];
    }

    function matchesQuery(item, q) {
      if (!q) return true;
      var hay = [item.title, item.alias, item.summary, item.description, (item.tags || []).join(" ")].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    }

    function list() {
      var q = state.query.trim().toLowerCase();
      var items = bag().filter(function (item) {
        if (state.tab === "experts") {
          if (state.kind && item.kind && item.kind !== state.kind) return false;
          if (state.category && item.category && item.category !== state.category) return false;
        }
        if (state.tab === "skills" && state.skillCategory && item.category && item.category !== state.skillCategory) {
          return false;
        }
        return matchesQuery(item, q);
      });
      if (state.tab === "experts" && state.sort === "latest") items = items.slice().reverse();
      if (state.tab === "experts" && state.sort === "hot") {
        items = items.slice().sort(function (a, b) {
          return (b.hot || 0) - (a.hot || 0);
        });
      }
      return items;
    }

    function featuredList() {
      var q = state.query.trim().toLowerCase();
      var items = (data.skills || []).filter(function (item) {
        return item.featured && matchesQuery(item, q);
      });
      if (!items.length) return [];
      var start = state.featuredSeed % items.length;
      return items.slice(start).concat(items.slice(0, start)).slice(0, 3);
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

    function iconHtml(item, sizeClass) {
      var style = item.iconColor ? ' style="background:' + escapeHtml(item.iconColor) + ';color:#fff"' : "";
      var cls = "market-card-icon" + (sizeClass ? " " + sizeClass : "");
      if (item.iconUrl) {
        return '<span class="' + cls + '"><img src="' + escapeHtml(item.iconUrl) + '" alt=""></span>';
      }
      return (
        '<span class="' +
        cls +
        '"' +
        style +
        ">" +
        escapeHtml(item.iconText || (item.title || "").slice(0, 1)) +
        "</span>"
      );
    }

    function examplesHtml(item, label, appearance) {
      var prompts = item.tryPrompts || [];
      if (!prompts.length) return "";
      var headingIcon = appearance === "expert" ? ICON_PIN : ICON_BULB;
      return (
        '<section class="market-dialog-examples" data-preview-examples>' +
        '<h3 class="market-dialog-examples-title">' +
        headingIcon +
        "<span>" +
        escapeHtml(label) +
        "</span></h3>" +
        '<ul class="market-dialog-example-list">' +
        prompts
          .map(function (prompt) {
            return (
              '<li><button type="button" class="market-dialog-example" data-example-prompt="' +
              escapeHtml(prompt) +
              '"><span>' +
              escapeHtml(prompt) +
              "</span>" +
              ICON_ARROW_OUT +
              "</button></li>"
            );
          })
          .join("") +
        "</ul></section>"
      );
    }

    function versionHtml(item) {
      if (!item.version) return "";
      return (
        '<div class="market-dialog-version" data-preview-version>' +
        "<strong>v" +
        escapeHtml(item.version) +
        "</strong><span>版本</span></div>"
      );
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
                  "\" data-preview-kind=\"experts\"><span>" +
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

    function renderFeatured() {
      if (!featured) return;
      var show = state.tab === "skills";
      featured.hidden = !show;
      if (!show) return;
      var items = featuredList();
      featured.innerHTML =
        '<div class="market-featured-head">' +
        "<h2>精选技能</h2>" +
        '<button type="button" class="market-featured-shuffle" data-featured-shuffle>' +
        ICON_SHUFFLE +
        "换一批</button></div>" +
        (items.length
          ? '<div class="market-featured-grid">' +
            items
              .map(function (item) {
                return cardHtml(item, "skills", true);
              })
              .join("") +
            "</div>"
          : '<p class="market-empty">暂无精选技能</p>');
    }

    function renderRecommendHead() {
      if (!recommend) return;
      var show = state.tab === "skills";
      recommend.hidden = !show;
      if (!show) return;
      recommend.innerHTML = "<h2>推荐</h2>";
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
        '<mai-tabs class="market-kind-tabs" appearance="line" label="专家类型">' +
        '<mai-tab value="expert" data-kind="expert"' +
        (state.kind === "expert" ? " selected" : "") +
        ">专家（" +
        counts.expert +
        "）</mai-tab>" +
        '<mai-tab value="team" data-kind="team"' +
        (state.kind === "team" ? " selected" : "") +
        ">专家团（" +
        counts.team +
        "）</mai-tab></mai-tabs>" +
        '<mai-tabs class="market-sort" appearance="segmented" label="专家排序">' +
        SORTS.map(function (s) {
          return (
            '<mai-tab value="' +
            s.id +
            '" data-sort="' +
            s.id +
            '"' +
            (state.sort === s.id ? " selected" : "") +
            ">" +
            s.label +
            "</mai-tab>"
          );
        }).join("") +
        "</mai-tabs>";
    }

    function renderCategories() {
      if (!categories) return;
      var show =
        (state.tab === "experts" || state.tab === "skills") && !state.query.trim();
      categories.hidden = !show;
      if (!show) return;
      var cats =
        state.tab === "skills"
          ? data.skillCategories || [{ id: "", label: "全部" }]
          : data.categories || [{ id: "", label: "全部" }];
      var current = state.tab === "skills" ? state.skillCategory : state.category;
      categories.innerHTML = cats
        .map(function (c) {
          return (
            "<mai-chip data-cat=\"" +
            escapeHtml(c.id) +
            "\"" +
            (current === c.id ? " selected" : "") +
            ">" +
            escapeHtml(c.label) +
            "</mai-chip>"
          );
        })
        .join("");
    }

    function cardHtml(item, tab, featuredCard) {
      var tags = (item.tags || [])
        .slice(0, 3)
        .map(function (tag) {
          return '<mai-tag title="' + escapeHtml(tag) + '">' + escapeHtml(tag) + "</mai-tag>";
        })
        .join("");
      var action =
        tab === "experts"
          ? '<button type="button" class="market-card-action" data-add="' +
            escapeHtml(item.id) +
            '" data-add-kind="experts">召唤</button>'
          : '<button type="button" class="market-card-action market-card-action--icon" data-add="' +
            escapeHtml(item.id) +
            '" data-add-kind="' +
            escapeHtml(tab) +
            '" aria-label="' +
            (tab === "skills" ? "安装" : "连接") +
            " " +
            escapeHtml(item.title) +
            '">' +
            ICON_PLUS +
            "</button>";
      return (
        '<article class="market-card' +
        (featuredCard ? " market-card--featured" : "") +
        '" data-preview="' +
        escapeHtml(item.id) +
        '" data-preview-kind="' +
        escapeHtml(tab) +
        '" tabindex="0">' +
        '<div class="market-card-top">' +
        iconHtml(item) +
        '<span class="market-card-text"><strong>' +
        escapeHtml(item.title) +
        "</strong>" +
        (item.alias ? '<span class="market-card-alias">' + escapeHtml(item.alias) + "</span>" : "") +
        '<p class="market-card-desc">' +
        escapeHtml(item.description || item.summary || "") +
        "</p></span>" +
        action +
        "</div>" +
        '<p class="market-card-summary">' +
        escapeHtml(item.summary || item.description || "") +
        "</p>" +
        (tags ? '<div class="market-card-tags">' + tags + "</div>" : "") +
        "</article>"
      );
    }

    function renderGrid() {
      var items = list();
      if (empty) {
        empty.hidden = items.length > 0;
        empty.textContent = emptyCopy();
      }
      if (!grid) return;
      grid.hidden = items.length === 0;
      grid.innerHTML = items
        .map(function (item) {
          return cardHtml(item, state.tab, false);
        })
        .join("");
    }

    function findItem(id, kind) {
      var bags = kind ? [kind] : ["experts", "skills", "connectors"];
      for (var t = 0; t < bags.length; t++) {
        var listBag = data[bags[t]] || [];
        for (var i = 0; i < listBag.length; i++) if (listBag[i].id === id) return { item: listBag[i], kind: bags[t] };
      }
      return null;
    }

    function primaryLabel(kind) {
      if (kind === "experts") return "召唤";
      if (kind === "skills") return "安装";
      return "连接";
    }

    function openPreview(id, kindHint) {
      var found = findItem(id, kindHint);
      if (!found || !dialog || !dialogCard) return;
      var item = found.item;
      var kind = found.kind;
      state.preview = item;
      state.previewKind = kind;
      dialog.hidden = false;
      dialog.setAttribute("data-preview-layout", kind);

      if (kind === "connectors") {
        dialogCard.innerHTML =
          '<button type="button" class="market-dialog-close" data-market-close aria-label="关闭">' +
          ICON_CLOSE +
          "</button>" +
          '<div class="market-dialog-connect">' +
          '<div class="market-dialog-connect-logos" aria-hidden="true">' +
          '<span class="market-dialog-agent">' +
          ICON_AGENT +
          "</span>" +
          '<span class="market-dialog-dots">•••</span>' +
          iconHtml(item, "market-card-icon--lg") +
          "</div>" +
          '<h2 id="market-preview-title">连接 ' +
          escapeHtml(item.title) +
          "</h2>" +
          '<p class="market-dialog-connect-desc">' +
          escapeHtml(item.description || "") +
          "</p>" +
          '<mai-button data-market-add-preview size="sm">连接</mai-button>' +
          examplesHtml(item, "试试这样用", "connector") +
          "</div>";
        return;
      }

      var titleHtml =
        kind === "experts" && item.alias
          ? '<span data-market-expert-detail-title>' +
            escapeHtml(item.title) +
            '</span><span class="market-dialog-title-alias" data-market-expert-alias><span aria-hidden="true">|</span> ' +
            escapeHtml(item.alias) +
            "</span>"
          : escapeHtml(item.title);

      var tags =
        kind === "experts" && item.tags && item.tags.length
          ? '<div class="market-dialog-tags">' +
            item.tags
              .map(function (tag) {
                return "<mai-tag>" + escapeHtml(tag) + "</mai-tag>";
              })
              .join("") +
            "</div>"
          : "";

      var exampleLabel =
        kind === "experts" ? (item.kind === "team" ? "专家团帮你做" : "专家帮你做") : "试试这样用";

      dialogCard.innerHTML =
        '<button type="button" class="market-dialog-close" data-market-close aria-label="关闭">' +
        ICON_CLOSE +
        "</button>" +
        '<div class="market-dialog-head">' +
        iconHtml(item, "market-card-icon--lg") +
        '<div class="market-dialog-head-main">' +
        '<h2 id="market-preview-title">' +
        titleHtml +
        "</h2>" +
        '<div class="market-dialog-actions"><mai-button data-market-add-preview size="sm">' +
        primaryLabel(kind) +
        "</mai-button></div>" +
        "</div></div>" +
        '<div class="market-dialog-body">' +
        '<p class="market-dialog-desc">' +
        escapeHtml(item.description || item.summary || "") +
        "</p>" +
        tags +
        versionHtml(item) +
        examplesHtml(item, exampleLabel, kind === "experts" ? "expert" : "skill") +
        "</div>";
    }

    function closePreview() {
      state.preview = null;
      state.previewKind = null;
      if (dialog) {
        dialog.hidden = true;
        dialog.removeAttribute("data-preview-layout");
      }
    }

    function syncChrome() {
      root.setAttribute("data-tab", state.tab);
      root.querySelectorAll("[data-market-tab]").forEach(function (btn) {
        var on = btn.getAttribute("data-market-tab") === state.tab;
        btn.classList.toggle("is-on", on);
        if ("selected" in btn) btn.selected = on;
        else btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (search) {
        search.placeholder = searchPlaceholder();
        if (search.setAttribute) search.setAttribute("aria-label", search.placeholder);
      }
      if (libraryBtn) {
        libraryBtn.hidden = state.tab === "connectors";
        var libLabel = state.tab === "skills" ? "已安装" : "我的专家";
        var libIcon = state.tab === "skills" ? "icon-renqun" : "icon-zhuanjia";
        libraryBtn.innerHTML =
          '<svg class="market-btn-ico" aria-hidden="true"><use href="#' +
          libIcon +
          '"></use></svg><span data-market-library-label>' +
          libLabel +
          "</span>";
      }
      if (createBtn) createBtn.hidden = state.tab !== "skills";
      if (customBtn) customBtn.hidden = state.tab !== "connectors";
      var catalog = root.querySelector("[data-expert-catalog-surface]");
      if (catalog) catalog.classList.toggle("is-skills", state.tab === "skills");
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
      renderFeatured();
      renderRecommendHead();
      renderToolbar();
      renderCategories();
      renderGrid();
      syncUrl();
    }

    function addToast(kind) {
      if (kind === "experts") toast(root, "召唤仅为示意，不跳转对话");
      else if (kind === "skills") toast(root, "安装仅为示意，不接安装接口");
      else toast(root, "连接仅为示意，不接授权接口");
    }

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-market-tab]");
      if (tab && root.contains(tab)) {
        state.tab = tab.getAttribute("data-market-tab");
        state.category = "";
        state.skillCategory = "";
        state.kind = "expert";
        closePreview();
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
        if (state.tab === "skills") state.skillCategory = cat.getAttribute("data-cat") || "";
        else state.category = cat.getAttribute("data-cat") || "";
        render();
        return;
      }
      if (e.target.closest("[data-featured-shuffle]")) {
        state.featuredSeed += 1;
        renderFeatured();
        return;
      }
      var add = e.target.closest("[data-add]");
      if (add && root.contains(add)) {
        e.preventDefault();
        e.stopPropagation();
        addToast(add.getAttribute("data-add-kind") || state.tab);
        return;
      }
      if (e.target.closest("[data-market-library]")) {
        toast(root, state.tab === "skills" ? "已安装列表仅为示意" : "我的专家仅为示意");
        return;
      }
      if (e.target.closest("[data-market-create]")) {
        toast(root, "添加技能仅为示意");
        return;
      }
      if (e.target.closest("[data-market-custom]")) {
        toast(root, "自定义连接器仅为示意");
        return;
      }
      var example = e.target.closest("[data-example-prompt]");
      if (example && root.contains(example)) {
        addToast(state.previewKind || state.tab);
        closePreview();
        return;
      }
      var card = e.target.closest("[data-preview]");
      if (card && root.contains(card) && !e.target.closest("[data-add]")) {
        openPreview(card.getAttribute("data-preview"), card.getAttribute("data-preview-kind"));
        return;
      }
      if (e.target.closest("[data-market-close]") || e.target === dialog) {
        closePreview();
        return;
      }
      if (e.target.closest("[data-market-add-preview]") && state.preview) {
        addToast(state.previewKind || state.tab);
        closePreview();
      }
    });

    root.addEventListener("keydown", function (e) {
      var card = e.target.closest(".market-card[data-preview]");
      if (card && root.contains(card) && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openPreview(card.getAttribute("data-preview"), card.getAttribute("data-preview-kind"));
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

    render();
    return { render: render, openPreview: openPreview };
  }

  global.MoreAIMarket = { mount: mount };
})(typeof window !== "undefined" ? window : this);
