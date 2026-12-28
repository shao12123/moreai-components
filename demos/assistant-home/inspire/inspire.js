/* MoreAI inspire community: tabs, filters, favorites, sticky header, preview dialog. */
(function (global) {
  var STORAGE_KEY = "desktop-inspire-favorites";
  var TABS = [
    { id: "doc", label: "文档写作" },
    { id: "data", label: "数据分析" },
    { id: "ppt", label: "PPT 制作" },
    { id: "design", label: "创意设计" },
    { id: "research", label: "深度研究" },
  ];
  var CATEGORIES_BY_TAB = {
    doc: [
      { id: "", label: "全部" },
      { id: "work-report", label: "工作报告" },
      { id: "project-plan", label: "项目方案" },
      { id: "meeting-notes", label: "会议纪要" },
      { id: "email", label: "电子邮件" },
      { id: "official-notice", label: "公文通知" },
      { id: "research-report", label: "调研报告" },
      { id: "speech", label: "演讲稿" },
      { id: "product-copy", label: "产品文案" },
    ],
    data: [
      { id: "", label: "全部" },
      { id: "trend-analysis", label: "趋势分析" },
      { id: "comparison-analysis", label: "对比分析" },
      { id: "anomaly-detection", label: "异常检测" },
      { id: "funnel-conversion", label: "漏斗转化" },
      { id: "retention-analysis", label: "留存分析" },
      { id: "structure-ratio", label: "结构占比" },
      { id: "correlation-analysis", label: "相关性分析" },
      { id: "trend-forecast", label: "趋势预测" },
    ],
    ppt: [
      { id: "", label: "全部" },
      { id: "funding-proposal", label: "融资与提案" },
      { id: "strategy-analysis", label: "策略与分析" },
      { id: "org-ops", label: "组织与运营" },
      { id: "brand-work", label: "品牌与作品" },
      { id: "go-to-market", label: "发布与推广" },
      { id: "training-teaching", label: "培训与教学" },
      { id: "life-celebration", label: "生活与庆典" },
    ],
    design: [
      { id: "", label: "全部" },
      { id: "brand-visual", label: "品牌视觉设计" },
      { id: "poster-graphic", label: "海报与平面设计" },
      { id: "social-visual", label: "社媒视觉设计" },
      { id: "ui-ux", label: "UI/UX 界面设计" },
      { id: "product-packaging", label: "产品与包装设计" },
      { id: "ad-creative", label: "广告创意设计" },
      { id: "infographic", label: "信息图与可视化" },
      { id: "illustration-art", label: "插画与艺术创作" },
    ],
    research: [
      { id: "", label: "全部" },
      { id: "industry-research", label: "行业研究" },
      { id: "company-research", label: "公司研究" },
      { id: "competitor-analysis", label: "竞品分析" },
      { id: "user-insights", label: "用户洞察" },
      { id: "tech-evaluation", label: "技术评估" },
      { id: "business-evaluation", label: "商业评估" },
    ],
  };
  var FAVORITES_CATEGORIES = [{ id: "", label: "全部" }].concat(TABS);

  /* 预览侧栏圆形钮：mai-icon / 线稿，槽内尺寸由 mai-button[round] 锁 12.6 */
  var ICON_STAR = '<mai-icon name="xingxing"></mai-icon>';
  var ICON_STAR_FILL = '<mai-icon name="xingxingtianchong"></mai-icon>';
  var ICON_DOWNLOAD = '<mai-icon name="xiazai"></mai-icon>';
  var ICON_CHECK =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SPIN = '<mai-icon name="jiazai"></mai-icon>';

  function setProjected(el, html) {
    if (!el) return;
    if (typeof el.replaceProjectedHtml === "function") el.replaceProjectedHtml(html);
    else el.innerHTML = html;
  }

  function loadFavIds(templates) {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) return templates.filter(t => t.favorited).map(t => t.id);
      var raw = JSON.parse(saved);
      return Array.isArray(raw) ? raw.map(String) : [];
    } catch (e) {
      return [];
    }
  }

  function saveFavIds(ids) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  }

  function toast(root, text) {
    var el = root.querySelector("mai-toast[data-inspire-toast], [data-inspire-toast]");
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

  function mount(root, templates, useTemplate) {
    if (!root || !templates || !templates.length) return null;
    var defaultTabEl = root.querySelector("[data-inspire-tab][selected]") || root.querySelector("[data-inspire-tab]");
    var defaultTab = (defaultTabEl && defaultTabEl.getAttribute("data-inspire-tab")) || "doc";
    if (!CATEGORIES_BY_TAB[defaultTab]) defaultTab = "doc";

    var communityFilters = { category: "", query: "" };
    var state = {
      tab: defaultTab,
      favoritesOnly: false,
      category: "",
      query: "",
      favIds: loadFavIds(templates),
      previewId: null,
      page: 0,
      downloadStatus: "idle",
    };
    var downloadTimer = 0;

    var header = root.querySelector("[data-inspire-header]");
    var tabsEl = root.querySelector("[data-inspire-tabs]");
    var backBtn = root.querySelector("[data-inspire-back]");
    var favEntryBtn = root.querySelector("[data-inspire-favorites]");
    var grid = root.querySelector("[data-inspire-grid]");
    var chips = root.querySelector("[data-inspire-chips]");
    var empty = root.querySelector("[data-inspire-empty]");
    var miss = root.querySelector("[data-inspire-miss]");
    var dialog = root.querySelector("[data-inspire-dialog]");
    var search = root.querySelector("[data-inspire-search]");

    function byId(id) {
      for (var i = 0; i < templates.length; i++) if (templates[i].id === id) return templates[i];
      return null;
    }

    function tabOf(t) {
      return t.tab || "ppt";
    }

    function isFav(id) {
      return state.favIds.indexOf(id) >= 0;
    }

    function slidesOf(t) {
      return t.previews && t.previews.length ? t.previews : [t.cover];
    }

    function toggleFav(id) {
      var next = state.favIds.slice();
      var i = next.indexOf(id);
      if (i >= 0) next.splice(i, 1);
      else next.push(id);
      state.favIds = next;
      saveFavIds(next);
      render();
      if (state.previewId === id) syncPreview();
      toast(root, i >= 0 ? "已取消收藏" : "收藏成功");
    }

    function activeCategories() {
      if (state.favoritesOnly) return FAVORITES_CATEGORIES;
      return CATEGORIES_BY_TAB[state.tab] || CATEGORIES_BY_TAB.doc;
    }

    function filtered() {
      var q = state.query.trim().toLowerCase();
      return templates.filter(function (t) {
        if (state.favoritesOnly) {
          if (!isFav(t.id)) return false;
          if (state.category && tabOf(t) !== state.category) return false;
        } else {
          if (tabOf(t) !== state.tab) return false;
          if (state.category && t.category !== state.category) return false;
        }
        if (!q) return true;
        return (t.name + " " + (t.description || "")).toLowerCase().indexOf(q) >= 0;
      });
    }

    function syncSearchUi() {
      if (search && search.value !== state.query) search.value = state.query;
      if (search) {
        search.placeholder = state.favoritesOnly ? "搜索灵感关键词" : "搜索灵感";
        if (search.setAttribute) search.setAttribute("aria-label", search.placeholder);
      }
    }

    var topRow = header && header.querySelector(".inspire-top");
    var collapseDistance = 0;
    var anchorY = 0;

    function revealHeader() {
      header.classList.remove("is-condensed");
      anchorY = Math.max(0, root.scrollTop);
    }

    if (topRow) {
      // On narrow screens the tools wrap. Measure the full distance to the end of the row.
      var headerSize = new ResizeObserver(function () {
        collapseDistance = topRow.offsetTop + topRow.offsetHeight;
        root.style.setProperty("--collapse-distance", collapseDistance + "px");
        root.style.setProperty("--inspire-header-height", header.offsetHeight + "px");
        syncScrollEdge();
      });
      headerSize.observe(topRow);
      headerSize.observe(header);
      topRow.addEventListener("focusin", revealHeader);
    }

    function syncScrollEdge() {
      if (!topRow || !collapseDistance) return;
      var y = Math.max(0, Math.min(root.scrollTop, root.scrollHeight - root.clientHeight));
      header.classList.toggle("is-scrolled", y > 0);

      // Measure intent from the last turning point, so slow scrolling works and jitter is ignored.
      if (y === 0 || topRow.querySelector("input:focus, :focus-visible")) {
        revealHeader();
      } else if (header.classList.contains("is-condensed")) {
        anchorY = Math.max(anchorY, y);
        if (anchorY - y >= 8) revealHeader();
      } else {
        anchorY = Math.min(anchorY, y);
        if (y >= collapseDistance && y - anchorY >= 20) {
          header.classList.add("is-condensed");
          anchorY = y;
        }
      }
    }

    var updateCategories = global.createCategorySwitch(chips);
    function renderChips() {
      updateCategories(state.favoritesOnly ? "favorites" : state.tab, activeCategories(), state.category);
    }

    function renderGrid() {
      var items = filtered();
      var favEmpty = state.favoritesOnly && items.length === 0;
      if (empty) {
        empty.hidden = !favEmpty;
        if (favEmpty) {
          var searching = !!state.query.trim();
          empty.querySelector(".inspire-empty-title").textContent = searching
            ? "没有找到相关灵感"
            : state.category ? "该分类下暂无收藏" : "暂无收藏";
          empty.querySelector("[data-inspire-browse]").textContent = searching
            ? "清空搜索"
            : "去灵感广场挑选灵感，收藏你喜欢的内容";
        }
      }
      if (miss) miss.hidden = state.favoritesOnly || items.length > 0;
      if (grid) {
        grid.hidden = items.length === 0;
        grid.classList.toggle("is-fav", state.favoritesOnly);
        grid.setAttribute("label", state.favoritesOnly ? "个人收藏" : "灵感");
        grid.innerHTML = items
          .map(function (t) {
            var fav = isFav(t.id);
            return (
              '<mai-feed-cover id="' +
              escapeHtml(t.id) +
              '" surface="inspire" cover="' +
              escapeHtml(t.cover) +
              '" favoritable' +
              (fav ? " favorited" : "") +
              "></mai-feed-cover>"
            );
          })
          .join("");
        grid.querySelectorAll("mai-feed-cover").forEach(function (card, index) {
          // 用 JS 数组传 slides：data: URI 自带逗号，走属性逗号串会被拆坏。
          card.heading = items[index].name;
          card.slides = slidesOf(items[index]);
        });
      }
    }

    function syncPreview() {
      if (!dialog) return;
      var t = byId(state.previewId);
      if (!t) {
        dialog.hidden = true;
        return;
      }
      dialog.hidden = false;
      var slides = slidesOf(t);
      if (state.page >= slides.length) state.page = 0;
      var main = dialog.querySelector("[data-inspire-main]");
      var thumbs = dialog.querySelector("[data-inspire-thumbs]");
      var title = dialog.querySelector("[data-inspire-title]");
      var desc = dialog.querySelector("[data-inspire-desc]");
      var favBtn = dialog.querySelector("[data-inspire-fav]");
      var dlBtn = dialog.querySelector("[data-inspire-download]");
      var prev = dialog.querySelector("[data-inspire-prev]");
      var next = dialog.querySelector("[data-inspire-next]");
      if (title) title.textContent = t.name;
      if (desc) desc.textContent = t.description || "这个灵感还没有简介";
      if (main) main.innerHTML = '<img src="' + slides[state.page] + '" alt="">';
      if (thumbs) {
        thumbs.innerHTML = slides
          .map(function (src, i) {
            return (
              '<button type="button" class="inspire-thumb' +
              (i === state.page ? " is-on" : "") +
              '" data-page="' +
              i +
              '"><span><img src="' +
              src +
              '" alt=""></span></button>'
            );
          })
          .join("");
      }
      if (favBtn) {
        var fav = isFav(t.id);
        favBtn.classList.toggle("is-on", fav);
        favBtn.setAttribute("aria-pressed", fav ? "true" : "false");
        favBtn.setAttribute("aria-label", fav ? "已收藏" : "收藏");
        setProjected(favBtn, fav ? ICON_STAR_FILL : ICON_STAR);
      }
      if (dlBtn) {
        dlBtn.classList.toggle("is-busy", state.downloadStatus === "busy");
        dlBtn.classList.toggle("is-success", state.downloadStatus === "success");
        dlBtn.disabled = state.downloadStatus === "busy";
        if (state.downloadStatus === "busy") setProjected(dlBtn, ICON_SPIN);
        else if (state.downloadStatus === "success") setProjected(dlBtn, ICON_CHECK);
        else setProjected(dlBtn, ICON_DOWNLOAD);
      }
      if (prev) prev.hidden = state.page <= 0;
      if (next) next.hidden = state.page >= slides.length - 1;
    }

    function openPreview(id) {
      state.previewId = id;
      state.page = 0;
      state.downloadStatus = "idle";
      clearTimeout(downloadTimer);
      syncPreview();
    }

    function closePreview() {
      state.previewId = null;
      state.downloadStatus = "idle";
      clearTimeout(downloadTimer);
      if (dialog) dialog.hidden = true;
    }

    function mockDownload() {
      if (!state.previewId || state.downloadStatus === "busy") return;
      state.downloadStatus = "busy";
      syncPreview();
      clearTimeout(downloadTimer);
      downloadTimer = setTimeout(function () {
        state.downloadStatus = "success";
        syncPreview();
        toast(root, "下载成功");
        downloadTimer = setTimeout(function () {
          if (state.downloadStatus === "success") {
            state.downloadStatus = "idle";
            syncPreview();
          }
        }, 4000);
      }, 700);
    }

    function render() {
      if (tabsEl) tabsEl.hidden = state.favoritesOnly;
      if (backBtn) backBtn.hidden = !state.favoritesOnly;
      if (favEntryBtn) favEntryBtn.hidden = state.favoritesOnly;

      root.querySelectorAll("[data-inspire-tab]").forEach(function (btn) {
        var key = btn.getAttribute("data-inspire-tab");
        var on = !state.favoritesOnly && state.tab === key;
        btn.classList.toggle("is-on", on);
        if ("selected" in btn) btn.selected = on;
        else btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      syncSearchUi();
      renderChips();
      renderGrid();
      syncScrollEdge();
    }

    root.addEventListener("scroll", syncScrollEdge, { passive: true });

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-inspire-tab]");
      if (tab && root.contains(tab)) {
        var nextTab = tab.getAttribute("data-inspire-tab");
        if (nextTab === "favorites") {
          state.favoritesOnly = true;
          state.category = "";
        } else if (CATEGORIES_BY_TAB[nextTab]) {
          state.favoritesOnly = false;
          state.tab = nextTab;
          state.category = "";
        }
        root.scrollTop = 0;
        render();
        return;
      }
      if (e.target.closest("[data-inspire-favorites]")) {
        communityFilters = { category: state.category, query: state.query };
        state.favoritesOnly = true;
        state.category = "";
        state.query = "";
        root.scrollTop = 0;
        render();
        return;
      }
      if (e.target.closest("[data-inspire-browse]")) {
        if (state.query.trim()) {
          state.query = "";
        } else {
          state.favoritesOnly = false;
          if (state.category) state.tab = state.category;
          state.category = "";
        }
        root.scrollTop = 0;
        render();
        return;
      }
      if (e.target.closest("[data-inspire-back]")) {
        state.favoritesOnly = false;
        state.category = communityFilters.category;
        state.query = communityFilters.query;
        root.scrollTop = 0;
        render();
        return;
      }
      var chip = e.target.closest("[data-cat]");
      if (chip && root.contains(chip)) {
        var category = chip.getAttribute("data-cat") || "";
        if (category === state.category) return;
        state.category = category;
        // A category change resets the cards, not the pinned header.
        anchorY = header && header.classList.contains("is-condensed") ? collapseDistance : 0;
        root.scrollTop = anchorY;
        render();
        return;
      }
      var fav = e.target.closest("[data-fav]");
      if (fav && root.contains(fav)) {
        e.preventDefault();
        e.stopPropagation();
        toggleFav(fav.getAttribute("data-fav"));
        return;
      }
      if (e.target.closest("[data-inspire-close]") || e.target === dialog) {
        closePreview();
        return;
      }
      var pageBtn = e.target.closest("[data-page]");
      if (pageBtn && dialog && dialog.contains(pageBtn)) {
        state.page = Number(pageBtn.getAttribute("data-page")) || 0;
        syncPreview();
        return;
      }
      if (e.target.closest("[data-inspire-prev]")) {
        state.page = Math.max(0, state.page - 1);
        syncPreview();
        return;
      }
      if (e.target.closest("[data-inspire-next]")) {
        state.page += 1;
        syncPreview();
        return;
      }
      if (e.target.closest("[data-inspire-fav]") && state.previewId) {
        toggleFav(state.previewId);
        return;
      }
      if (e.target.closest("[data-inspire-download]") && state.previewId) {
        mockDownload();
        return;
      }
      if (e.target.closest("[data-inspire-use]") && state.previewId) {
        useTemplate(state.previewId);
        closePreview();
      }
    });

    root.addEventListener("favorite", function (e) {
      var item = e.target && e.target.closest ? e.target.closest("mai-feed-cover") : null;
      if (!item || !root.contains(item)) return;
      toggleFav(item.id);
    });

    root.addEventListener("activate", function (e) {
      var item = e.target && e.target.closest ? e.target.closest("mai-feed-cover") : null;
      if (!item || !root.contains(item)) return;
      openPreview(item.id);
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value || "";
        render();
      });
      search.addEventListener("clear", function () {
        state.query = "";
        render();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.previewId) closePreview();
    });

    render();
    return { render: render, openPreview: openPreview };
  }

  global.MoreAIInspire = {
    mount: mount,
    TABS: TABS,
    CATEGORIES_BY_TAB: CATEGORIES_BY_TAB,
    CATEGORIES: CATEGORIES_BY_TAB.doc,
  };
})(typeof window !== "undefined" ? window : this);
