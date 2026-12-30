/* MoreAI market browse: experts / skills / connectors. No install APIs. */
(function (global) {
  var SORTS = [
    { id: "comprehensive", label: "综合" },
    { id: "hot", label: "最热" },
    { id: "latest", label: "最新" },
  ];
  var ICON_YOU =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SHUFFLE =
    '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12.5 3.5H10l-2.2 3M3.5 3.5h2.2L8 6.8m0 2.4 2.2 3.1H12.5M3.5 12.5h2.2L8 9.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12.5 3.5 14 5l-1.5 1.5M12.5 10.5 14 12l-1.5 1.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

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
      query: params.get("search") || "",
      kind: params.get("kind") === "team" ? "team" : "expert",
      sort: { expert: "comprehensive", team: "comprehensive" },
      category: "",
      skillCategory: "",
      featuredSeed: 0,
    };
    if (["experts", "skills", "connectors"].indexOf(state.tab) < 0) state.tab = "experts";

    var grid = root.querySelector("[data-market-grid]");
    var scroll = root.querySelector("[data-market-scroll]");
    var filters = root.querySelector(".market-filters");
    function syncSticky() {
      if (filters.hidden) return;
      var viewportTop = scroll.getBoundingClientRect().top;
      filters.classList.toggle("is-scrolled", scroll.scrollTop > 0 && filters.getBoundingClientRect().top <= viewportTop);
    }
    scroll.addEventListener("scroll", syncSticky, { passive: true });
    new ResizeObserver(syncSticky).observe(scroll);
    function resetResults() {
      if (!filters.classList.contains("is-scrolled")) return;
      scroll.scrollTop += filters.parentElement.getBoundingClientRect().top
        - scroll.getBoundingClientRect().top + parseFloat(getComputedStyle(filters).marginTop);
    }
    var scenes = root.querySelector("[data-market-scenes]");
    var featured = root.querySelector("[data-market-featured]");
    var recommend = root.querySelector("[data-market-recommend]");
    var toolbar = root.querySelector("[data-expert-toolbar]");
    var categories = root.querySelector("[data-market-categories]");
    var updateCategories = global.createCategorySwitch(categories);
    var updateSort = global.createCategorySwitch(root.querySelector(".market-sort"), "sort");
    var results = root.querySelector("[data-expert-search-results]");
    var empty = root.querySelector("[data-market-empty]");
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
          if (state.category && !item.categories.includes(state.category)) return false;
        }
        if (state.tab === "skills" && state.skillCategory && item.category && item.category !== state.skillCategory) {
          return false;
        }
        return matchesQuery(item, q);
      });
      // The catalog snapshot uses the same rank for 综合 and 最热.
      if (state.tab === "experts" && state.sort[state.kind] === "latest") {
        items.sort(function (a, b) { return a.latest - b.latest; });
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
      if (state.tab === "experts") {
        var kind = state.kind === "team" ? "专家团" : "专家";
        return q ? "未找到匹配的" + kind + "，换个关键词试试" : "暂无" + kind;
      }
      if (q) return "未找到相关内容";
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
          ? '<mai-feeds class="market-featured-grid" preset="compact" label="精选技能">' +
            items
              .map(function (item) {
                return cardHtml(item, "skills", true);
              })
              .join("") +
            "</mai-feeds>"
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
      toolbar.querySelector(".market-kind-tabs").select(state.kind);
      updateSort("sort", SORTS, state.sort[state.kind]);
    }

    function renderCategories() {
      if (!categories) return;
      var show =
        (state.tab === "experts" || state.tab === "skills") && !state.query.trim();
      categories.parentElement.hidden = !show;
      if (!show) return;
      var skills = state.tab === "skills";
      var options = (skills ? data.skillCategories : data.categories) || [{ id: "", label: "全部" }];
      updateCategories(state.tab, options, skills ? state.skillCategory : state.category);
    }

    function cardHtml(item, tab, featuredCard) {
      var tags = (item.tags || []).slice(0, 3).join(",");
      var desc = item.description || item.summary || "";
      var base =
        ' id="' + escapeHtml(item.id) +
        '" heading="' + escapeHtml(item.title || "") +
        '" mark="' + escapeHtml(item.iconText || (item.title || "").slice(0, 1)) + '"' +
        (item.iconUrl ? ' mark-src="' + escapeHtml(assetUrl(item.iconUrl)) + '"' : "") +
        (item.iconColor ? ' mark-color="' + escapeHtml(item.iconColor) + '"' : "");

      if (tab === "experts") {
        return (
          "<mai-feed-expert" +
          base +
          (item.alias ? ' alias="' + escapeHtml(item.alias) + '"' : "") +
          ((item.summary || desc)
            ? ' summary="' + escapeHtml(item.summary || desc) + '"'
            : "") +
          (tags ? ' tags="' + escapeHtml(tags) + '"' : "") +
          ' chat-label="召唤"' +
          "></mai-feed-expert>"
        );
      }
      var extra = desc ? ' description="' + escapeHtml(desc) + '"' : "";
      if (tab === "skills") {
        return (
          "<mai-feed-skill" +
          base +
          ' state="available"' +
          extra +
          "></mai-feed-skill>"
        );
      }
      return (
        "<mai-feed-connector" +
        base +
        ' state="idle"' +
        extra +
        "></mai-feed-connector>"
      );
    }

    function renderGrid() {
      var items = list();
      var keyword = state.query.trim();
      results.hidden = state.tab !== "experts" || !keyword;
      results.textContent = results.hidden ? "" : '搜索 "' + keyword + '" 找到 ' + items.length +
        (state.kind === "team" ? " 个专家团" : " 位专家");
      if (empty) {
        empty.hidden = items.length > 0;
        empty.textContent = emptyCopy();
      }
      if (!grid) return;
      grid.hidden = items.length === 0;
      grid.preset = state.tab === "experts" ? "expert" : "compact";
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

    function syncCardDetails(scope) {
      scope.querySelectorAll("mai-feed-expert, mai-feed-skill, mai-feed-connector").forEach(function (card) {
        var kind = card.localName === "mai-feed-expert" ? "experts" : card.localName === "mai-feed-skill" ? "skills" : "connectors";
        var found = findItem(card.id, kind);
        if (!found) return;
        if (kind === 'experts') card.kind = found.item.kind === 'team' ? 'team' : 'expert';
        card.detailDescription = found.item.description || found.item.summary || "";
        card.detailVersion = found.item.version || "";
        card.detailExamples = found.item.tryPrompts || [];
      });
    }

    function openPreview(id, kindHint) {
      var found = findItem(id, kindHint);
      if (!found) return;
      var card = Array.from(root.querySelectorAll("mai-feed-expert, mai-feed-skill, mai-feed-connector"))
        .find(function (node) { return node.id === id; });
      if (card) { card.showDetail(); return; }
      // 场景入口可能指向当前筛选外的资源；仍由同一张卡管理弹窗。
      var host = document.createElement("div");
      host.innerHTML = cardHtml(found.item, found.kind, false);
      root.append(host);
      syncCardDetails(host);
      card = host.firstElementChild;
      card.updateComplete.then(function () {
        card.querySelector("article").hidden = true;
        card.showDetail();
      });
      card.addEventListener("detail-open-change", function (event) {
        if (!event.detail.open) queueMicrotask(function () { host.remove(); });
      });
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
        if (search.value !== state.query) search.value = state.query;
        search.placeholder = searchPlaceholder();
        if (search.setAttribute) search.setAttribute("aria-label", search.placeholder);
      }
      if (libraryBtn) {
        libraryBtn.hidden = state.tab === "connectors";
        var libLabel = state.tab === "skills" ? "已安装" : "我的专家";
        var libIcon = state.tab === "skills" ? "icon-renqun" : "icon-zhuanjia";
        libraryBtn.querySelector("use").setAttribute("href", "#" + libIcon);
        libraryBtn.querySelector("[data-market-library-label]").textContent = libLabel;
      }
      if (createBtn) createBtn.hidden = state.tab !== "skills";
      if (customBtn) customBtn.hidden = state.tab !== "connectors";
    }

    function syncUrl() {
      try {
        var url = new URL(location.href);
        url.searchParams.set("tab", state.tab);
        if (state.tab === "experts" && state.kind === "team") url.searchParams.set("kind", "team");
        else url.searchParams.delete("kind");
        if (state.query) url.searchParams.set("search", state.query);
        else url.searchParams.delete("search");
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
      filters.hidden = categories.parentElement.hidden;
      renderGrid();
      syncCardDetails(root);
      syncSticky();
      syncUrl();
    }

    function addToast(kind, id) {
      if (kind === "experts") toast(root, "召唤仅为示意，不跳转对话");
      else if (kind === "skills") toast(root, "安装仅为示意，不接安装接口");
      else if (id) {
        global.demoConnectors.set(id, true);
        toast(root, "已添加到演示输入框，未连接真实账号");
      }
    }

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-market-tab]");
      if (tab && root.contains(tab)) {
        if (state.tab === tab.getAttribute("data-market-tab")) return;
        state.tab = tab.getAttribute("data-market-tab");
        state.query = "";
        scroll.scrollTop = 0;
        state.category = "";
        state.skillCategory = "";
        state.kind = "expert";
        root.querySelectorAll("mai-feed-expert, mai-feed-skill, mai-feed-connector").forEach(function (card) {
          if (card.detailOpen) card.closeDetail();
        });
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
        state.sort[state.kind] = sort.getAttribute("data-sort");
        render();
        return;
      }
      var cat = e.target.closest("[data-cat]");
      if (cat && root.contains(cat)) {
        if (state.tab === "skills") state.skillCategory = cat.getAttribute("data-cat") || "";
        else state.category = cat.getAttribute("data-cat") || "";
        resetResults();
        render();
        return;
      }
      if (e.target.closest("[data-featured-shuffle]")) {
        state.featuredSeed += 1;
        renderFeatured();
        syncCardDetails(root);
        return;
      }
      var add = e.target.closest("[data-add]");
      if (add && root.contains(add)) {
        e.preventDefault();
        e.stopPropagation();
        addToast(add.getAttribute("data-add-kind") || state.tab, add.getAttribute("data-add"));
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
      var card = e.target.closest("[data-preview]");
      if (card && root.contains(card) && !e.target.closest("[data-add]")) {
        openPreview(card.getAttribute("data-preview"), card.getAttribute("data-preview-kind"));
        return;
      }
    });

    root.addEventListener("example", function (e) {
      var card = e.target.closest("mai-feed-expert, mai-feed-skill, mai-feed-connector");
      if (!card) return;
      var kind = card.localName === "mai-feed-expert" ? "experts" : card.localName === "mai-feed-skill" ? "skills" : "connectors";
      addToast(kind, card.id);
      card.closeDetail();
    });

    ["chat", "install", "connect"].forEach(function (name) {
      root.addEventListener(name, function (e) {
        var item = e.target && e.target.closest
          ? e.target.closest("mai-feed-expert, mai-feed-skill, mai-feed-connector")
          : null;
        if (!item || !root.contains(item)) return;
        addToast(item.localName === "mai-feed-expert" ? "experts" : item.localName === "mai-feed-skill" ? "skills" : "connectors", item.id);
      });
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value || "";
        if (state.query.trim()) state.category = "";
        scroll.scrollTop = 0;
        render();
      });
    }

    render();
    return { render: render, openPreview: openPreview };
  }

  global.MoreAIMarket = { mount: mount };
})(typeof window !== "undefined" ? window : this);
