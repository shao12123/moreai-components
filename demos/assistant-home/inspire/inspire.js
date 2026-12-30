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

  function configureCover(card, item) {
    card.heading = item.name;
    card.cover = item.cover;
    card.workType = { doc: 'doc-writing', data: 'data-analysis', ppt: 'ppt-making', design: 'creative-design', research: 'deep-research' }[item.tab] || '';
    // data: URI 中包含逗号，使用 JS 数组传递。
    card.detailPages = item.previews?.length ? item.previews : [item.cover];
    card.slides = card.detailPages;
    card.detailDescription = item.description;
    card.favoritable = true;
    card.downloadable = true;
  }

  // 静态项目只有本地预览素材。将它们内嵌到可离线打开的 HTML 中。
  async function downloadPreview(card) {
    if (card.downloadState === "busy") return;
    card.downloadState = "busy";
    try {
      const doc = document.implementation.createHTMLDocument(card.heading);
      const charset = doc.createElement("meta");
      charset.setAttribute("charset", "utf-8");
      doc.head.prepend(charset);
      for (const [index, src] of card.detailPages.entries()) {
        const image = doc.createElement("img");
        if (src.startsWith("data:") || location.protocol === "file:") {
          image.src = src;
        } else {
          const response = await fetch(src, { mode: "same-origin" });
          if (!response.ok) throw new Error("Preview unavailable");
          const blob = await response.blob();
          image.src = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(blob);
          });
        }
        image.alt = card.heading + " / " + (index + 1);
        image.style.cssText = "display:block;width:100%;max-width:1280px;margin:0 auto 16px;break-after:page";
        doc.body.append(image);
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(["<!doctype html>", doc.documentElement.outerHTML], { type: "text/html" }));
      link.download = card.heading + " - 预览.html";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      card.downloadState = "success";
      setTimeout(() => { card.downloadState = "idle"; }, 4000);
    } catch {
      card.downloadState = "idle";
      toast(card, "预览下载失败，请重试");
    }
  }

  function previewHomeTemplate(item, trigger, onUse) {
    if (document.querySelector(".home-template-preview")) return;
    const card = document.createElement("mai-feed-cover");
    card.className = "home-template-preview";
    card.surface = "inspire";
    configureCover(card, item);
    card.favorited = loadFavIds(global.INSPIRE_TEMPLATES).includes(item.id);
    let applying = false;
    card.addEventListener("favorite", event => {
      const ids = new Set(loadFavIds(global.INSPIRE_TEMPLATES));
      const next = event.detail.favorited;
      if (next) ids.add(item.id);
      else ids.delete(item.id);
      try {
        saveFavIds([...ids]);
        card.favorited = next;
        toast(card, next ? "收藏成功" : "已取消收藏");
      } catch {
        toast(card, "无法保存收藏，请检查浏览器设置");
      }
    });
    card.addEventListener("download", () => downloadPreview(card));
    card.addEventListener("use", () => {
      applying = true;
      card.closeDetail();
    });
    card.addEventListener("detail-open-change", event => {
      if (event.detail.open) return;
      queueMicrotask(() => {
        if (card.detailOpen) return;
        card.remove();
        if (applying) onUse(item);
        else trigger.focus({ preventScroll: true });
      });
    });
    document.body.append(card);
    card.showDetail();
    card.updateComplete.then(async () => {
      const dialog = card.querySelector("mai-dialog");
      if (!dialog) return;
      await dialog.updateComplete;
      const panel = dialog.querySelector("dialog");
      if (!panel) return;
      const notice = document.createElement("mai-toast");
      notice.dataset.inspireToast = "";
      panel.append(notice);
    });
  }

  const categoryNames = {
    '': 'All', doc: 'Writing', data: 'Data', ppt: 'PPT', design: 'Design', research: 'Research',
    'work-report': 'Reports', 'project-plan': 'Project plans', 'meeting-notes': 'Meeting notes',
    email: 'Email', 'official-notice': 'Notices', 'research-report': 'Research reports',
    speech: 'Speeches', 'product-copy': 'Product copy',
    'trend-analysis': 'Trends', 'comparison-analysis': 'Comparisons', 'anomaly-detection': 'Anomalies',
    'funnel-conversion': 'Funnels', 'retention-analysis': 'Retention', 'structure-ratio': 'Composition',
    'correlation-analysis': 'Correlations', 'trend-forecast': 'Forecasts',
    'funding-proposal': 'Pitch decks', 'strategy-analysis': 'Strategy', 'org-ops': 'Operations',
    'brand-work': 'Portfolios', 'go-to-market': 'Marketing', 'training-teaching': 'Education',
    'life-celebration': 'Celebrations', 'brand-visual': 'Branding', 'poster-graphic': 'Posters',
    'social-visual': 'Social media', 'ui-ux': 'UI/UX', 'product-packaging': 'Packaging',
    'ad-creative': 'Ads', infographic: 'Infographics', 'illustration-art': 'Illustration',
    'industry-research': 'Industry', 'company-research': 'Companies', 'competitor-analysis': 'Competitors',
    'user-insights': 'User insights', 'tech-evaluation': 'Technology', 'business-evaluation': 'Business'
  };

  function bindCategoryScroll(chips) {
    const viewport = chips.parentElement;
    const group = viewport.parentElement;
    if (!group.classList.contains('inspire-categories')) return;
    function step(direction, label) {
      const button = document.createElement('button');
      button.className = 'inspire-step';
      button.type = 'button';
      button.setAttribute('aria-label', label);
      button.hidden = true;
      button.onclick = () => viewport.scrollBy({
        left: direction * viewport.clientWidth * 0.8,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
      return button;
    }
    const prev = step(-1, '向左滚动分类');
    const next = step(1, '向右滚动分类');
    group.prepend(prev);
    group.append(next);
    function sync() {
      const overflow = viewport.scrollWidth > group.clientWidth + 1;
      prev.hidden = !overflow || viewport.scrollLeft <= 1;
      next.hidden = !overflow || viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;
    }
    viewport.addEventListener('scroll', sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(group);
    observer.observe(chips);
    observer.observe(viewport);
  }

  function mount(root, templates, useTemplate) {
    if (!root || !templates || !templates.length) return null;
    var defaultTabEl = root.querySelector("[data-inspire-tab][selected]") || root.querySelector("[data-inspire-tab]");
    var defaultTab = (defaultTabEl && defaultTabEl.getAttribute("data-inspire-tab")) || "doc";
    if (!CATEGORIES_BY_TAB[defaultTab]) defaultTab = "doc";

    const english = () => global.MoreAI.getLocale() === 'en-US';
    const copy = (zh, en) => english() ? en : zh;
    const embedded = global !== global.top && new URLSearchParams(location.search).get('preview') === 'shell';
    var communityFilters = { category: "", query: "" };
    var state = {
      tab: defaultTab,
      favoritesOnly: false,
      category: "",
      query: "",
      favIds: loadFavIds(templates),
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
    var search = root.querySelector("[data-inspire-search]");

    function tabOf(t) {
      return t.tab || "ppt";
    }

    function isFav(id) {
      return state.favIds.indexOf(id) >= 0;
    }

    function toggleFav(id) {
      var next = state.favIds.slice();
      var i = next.indexOf(id);
      if (i >= 0) next.splice(i, 1);
      else next.push(id);
      state.favIds = next;
      if (!embedded) saveFavIds(next);
      root.querySelectorAll("mai-feed-cover").forEach(function (card) {
        card.favorited = isFav(card.id);
      });
      if (!root.querySelector("mai-feed-cover[detail-open]")) render();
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
          if (t.homeOnly || tabOf(t) !== state.tab) return false;
          if (state.category && t.category !== state.category) return false;
        }
        if (!q) return true;
        return (t.name + " " + (t.description || "")).toLowerCase().indexOf(q) >= 0;
      });
    }

    function syncSearchUi() {
      if (search && search.value !== state.query) search.value = state.query;
      if (search) {
        search.placeholder = state.favoritesOnly ? copy('搜索灵感关键词', 'Search favorites') : copy('搜索灵感', 'Search ideas');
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

    bindCategoryScroll(chips);
    tabsEl.addEventListener('keydown', event => {
      const buttons = Array.from(tabsEl.querySelectorAll('[role="tab"]'));
      const index = buttons.indexOf(event.target);
      if (index < 0) return;
      const target = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1 }[event.key];
      if (target == null) return;
      event.preventDefault();
      const button = buttons[(target + buttons.length) % buttons.length];
      button.focus({ preventScroll: true });
      button.click();
    });
    function revealTab() {
      const selected = tabsEl.querySelector('[data-inspire-tab].is-on');
      if (!selected || tabsEl.hidden) return;
      const box = tabsEl.getBoundingClientRect();
      const item = selected.getBoundingClientRect();
      tabsEl.scrollLeft += Math.min(0, item.left - box.left) + Math.max(0, item.right - box.right);
    }
    new ResizeObserver(revealTab).observe(tabsEl);
    var updateCategories = global.createCategorySwitch(chips);
    function renderChips() {
      const key = state.favoritesOnly ? 'favorites' : state.tab;
      const options = activeCategories().map(item => ({ id: item.id, label: copy(item.label, categoryNames[item.id]) }));
      updateCategories(key + global.MoreAI.getLocale(), options, state.category);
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
        grid.replaceChildren(...items.map(function (item) {
          const card = document.createElement("mai-feed-cover");
          card.id = item.id;
          card.surface = "inspire";
          card.favorited = isFav(item.id);
          configureCover(card, item);
          return card;
        }));
      }
    }

    function openPreview(id) {
      var card = Array.from(root.querySelectorAll("mai-feed-cover")).find(function (node) { return node.id === id; });
      if (card) card.showDetail();
    }

    function mockDownload(card) {
      if (card.downloadState === "busy") return;
      card.downloadState = "busy";
      clearTimeout(downloadTimer);
      downloadTimer = setTimeout(function () {
        card.downloadState = "success";
        toast(root, "下载成功");
        downloadTimer = setTimeout(function () { card.downloadState = "idle"; }, 4000);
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
      revealTab();
      syncSearchUi();
      renderChips();
      renderGrid();
      syncScrollEdge();
    }

    function syncLabels() {
      TABS.forEach(tab => {
        const label = tabsEl.querySelector('[value="' + tab.id + '"] .mai-tab__content');
        if (label?.firstChild) label.firstChild.nodeValue = copy(tab.label, categoryNames[tab.id]);
      });
      const favorites = copy('个人收藏', 'Favorites');
      backBtn.querySelector('span').textContent = favorites;
      const favoriteLabel = favEntryBtn.querySelector('.mai-btn__content > span');
      if (favoriteLabel) favoriteLabel.textContent = favorites;
      tabsEl.label = copy('灵感分类', 'Work type');
      chips.setAttribute('aria-label', copy('灵感类型', 'Category'));
      root.querySelectorAll('.inspire-step').forEach((button, index) => {
        button.setAttribute('aria-label', index ? copy('向右滚动分类', 'Next categories') : copy('向左滚动分类', 'Previous categories'));
      });
      miss.textContent = copy('没有找到相关灵感', 'No results');
      syncSearchUi();
      renderChips();
      revealTab();
    }
    document.addEventListener('mai-locale', syncLabels);
    if (english()) Promise.all([tabsEl.updateComplete, favEntryBtn.updateComplete]).then(syncLabels);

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
    });

    root.addEventListener("favorite", function (e) {
      var item = e.target && e.target.closest ? e.target.closest("mai-feed-cover") : null;
      if (!item || !root.contains(item)) return;
      toggleFav(item.id);
    });

    root.addEventListener("download", function (e) {
      var card = e.target.closest("mai-feed-cover");
      if (card) mockDownload(card);
    });
    root.addEventListener("use", function (e) {
      var card = e.target.closest("mai-feed-cover");
      if (!card) return;
      if (embedded) {
        toast(root, '已选择「' + card.heading + '」');
      } else {
        useTemplate(card.id);
      }
      card.closeDetail();
    });
    root.addEventListener("detail-open-change", function (e) {
      if (!e.detail.open && state.favoritesOnly) queueMicrotask(render);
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

    function refreshFavorites() {
      if (embedded) return;
      state.favIds = loadFavIds(templates);
      if (state.favoritesOnly && !root.querySelector("mai-feed-cover[detail-open]")) renderGrid();
      else root.querySelectorAll("mai-feed-cover").forEach(card => { card.favorited = isFav(card.id); });
    }
    global.addEventListener("storage", event => {
      if (event.key === STORAGE_KEY) refreshFavorites();
    });
    global.addEventListener("pageshow", event => {
      if (event.persisted) refreshFavorites();
    });
    render();
    return { render: render, openPreview: openPreview };
  }

  global.MoreAIInspire = {
    mount: mount,
    previewHomeTemplate,
    TABS: TABS,
    CATEGORIES_BY_TAB: CATEGORIES_BY_TAB,
    CATEGORIES: CATEGORIES_BY_TAB.doc,
  };
})(typeof window !== "undefined" ? window : this);
