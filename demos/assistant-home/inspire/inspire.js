/* MoreAI inspire community: tabs, filters, favorites, sticky header, preview dialog. */
(function (global) {
  var STORAGE_KEY = "desktop-inspire-favorites";
  var AUTOPLAY_MS = 1400;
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

  function loadFavIds() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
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

    var state = {
      tab: defaultTab,
      favoritesOnly: false,
      category: "",
      query: "",
      favIds: loadFavIds(),
      previewId: null,
      page: 0,
      downloadStatus: "idle",
    };
    var flipTimer = 0;
    var activeTrack = null;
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
      var list = t.previews && t.previews.length ? t.previews.slice() : [t.cover];
      while (list.length < 4) list.push(t.cover);
      return list;
    }

    function stopFlip() {
      clearInterval(flipTimer);
      if (activeTrack) activeTrack.remove();
      activeTrack = null;
    }

    // Lit 在网格写入后异步渲染封面。捕获封面自身的进出事件，避免移到收藏钮时重播。
    if (grid) {
      grid.addEventListener("pointerenter", function (event) {
        var cover = event.target;
        if (!cover.matches("[data-flip]")) return;
        var item = byId(cover.dataset.flip);
        if (!item || !item.previews) return;
        var slides = item.previews.slice();
        // 示例数据末尾重复封面，循环时直接回到首帧。
        if (slides.length > 1 && slides[slides.length - 1] === slides[0]) slides.pop();
        if (slides.length < 2) return;
        stopFlip();
        var track = document.createElement("div");
        track.className = "inspire-slide-track";
        track.setAttribute("aria-hidden", "true");
        slides.forEach(function (src) {
          var img = new Image();
          img.alt = "";
          img.draggable = false;
          img.src = src;
          track.appendChild(img);
        });
        cover.appendChild(track);
        activeTrack = track;
        var page = 0;
        flipTimer = setInterval(function () {
          page = (page + 1) % slides.length;
          track.scrollTo({ left: page * track.clientWidth, behavior: page ? "smooth" : "instant" });
        }, AUTOPLAY_MS);
      }, true);
      grid.addEventListener("pointerleave", function (event) {
        if (activeTrack && activeTrack.parentNode === event.target) stopFlip();
      }, true);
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

    function syncStuck() {
      if (!header) return;
      header.classList.toggle("is-stuck", root.scrollTop > 0);
    }

    var lens, highlight;
    var renderedGroup = null;
    var chipRenderToken = 0;
    var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    if (chips) {
      highlight = document.createElement("span");
      highlight.setAttribute("data-glass-highlight", "");
      highlight.setAttribute("aria-hidden", "true");
      // The renderer caches its backdrop colour when it measures the pill.
      new MutationObserver(function () {
        if (lens && !chips.hidden) lens.sync(false);
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      chips.addEventListener("keydown", function (event) {
        var buttons = Array.from(chips.querySelectorAll("button"));
        var index = buttons.indexOf(event.target);
        if (index < 0) return;
        if (event.key === "ArrowRight") index = (index + 1) % buttons.length;
        else if (event.key === "ArrowLeft") index = (index + buttons.length - 1) % buttons.length;
        else if (event.key === "Home") index = 0;
        else if (event.key === "End") index = buttons.length - 1;
        else return;
        event.preventDefault();
        buttons[index].focus({ preventScroll: true });
        buttons[index].click();
      });
    }

    function renderChips() {
      if (!chips) return;
      var viewport = chips.parentElement;
      var hideForEmptyFav = state.favoritesOnly && state.favIds.length === 0 && !state.query.trim();
      var wasHidden = viewport.hidden;
      viewport.hidden = chips.hidden = hideForEmptyFav;
      if (chips.hidden) return;

      var groupKey = state.favoritesOnly ? "favorites" : state.tab;
      var groupChanged = renderedGroup !== groupKey;
      var previous = groupChanged ? null : chips.querySelector("mai-chip[selected]");

      if (groupChanged) {
        if (highlight.parentNode) highlight.parentNode.removeChild(highlight);
        Array.from(chips.querySelectorAll("mai-chip")).forEach(function (node) {
          node.remove();
        });
        activeCategories().forEach(function (category) {
          var item = document.createElement("mai-chip");
          item.dataset.cat = category.id;
          item.textContent = category.label;
          chips.appendChild(item);
        });
        renderedGroup = groupKey;
        viewport.scrollLeft = 0;
      } else if (!wasHidden && previous && previous.dataset.cat === state.category) {
        return;
      }

      var selected = null;
      chips.querySelectorAll("mai-chip").forEach(function (item) {
        var match = item.dataset.cat === state.category;
        item.toggleAttribute("selected", match);
        if (match) selected = item;
      });
      if (!selected) {
        selected = chips.querySelector("mai-chip");
        if (selected) {
          state.category = selected.dataset.cat || "";
          selected.setAttribute("selected", "");
        }
      }
      if (!selected) return;

      var token = ++chipRenderToken;
      Promise.resolve(selected.updateComplete).then(function () {
        if (token !== chipRenderToken || chips.hidden || !selected.selected) return;
        var button = selected.querySelector("button");
        if (!button) return;
        var old = highlight.getBoundingClientRect();
        button.prepend(highlight);
        var animate = !!previous && !wasHidden && !groupChanged && !reducedMotion.matches;
        if (lens === undefined) {
          lens = global.CategoryGlass?.attach(chips.querySelector("canvas")) || null;
        } else if (lens) {
          lens.sync(animate);
        }
        if (!lens && animate && old.width) {
          var rect = button.getBoundingClientRect();
          highlight.animate(
            [
              { transform: "translateX(" + (old.left - rect.left) + "px)", width: old.width + "px" },
              { transform: "translateX(0)", width: rect.width + "px" },
            ],
            { duration: 300, easing: "ease-out" }
          );
        }
        var x = selected.offsetLeft;
        var left = viewport.scrollLeft;
        var gutter = parseFloat(getComputedStyle(viewport).paddingLeft) || 0;
        var visibleWidth = viewport.clientWidth - 2 * gutter;
        var target = Math.max(x + selected.offsetWidth + 4 - visibleWidth, Math.min(left, x - 4));
        viewport.scrollTo({ left: Math.max(0, target), behavior: animate ? "smooth" : "instant" });
      });
    }

    function renderGrid() {
      stopFlip();
      var items = filtered();
      var favEmpty = state.favoritesOnly && !state.query.trim() && state.favIds.length === 0;
      if (empty) empty.hidden = !favEmpty;
      if (miss) {
        miss.hidden = favEmpty || items.length > 0;
        if (!miss.hidden) {
          miss.textContent =
            state.favoritesOnly && !state.query.trim()
              ? "该分类下暂无收藏"
              : "没有找到相关灵感";
        }
      }
      if (grid) {
        grid.hidden = favEmpty || items.length === 0;
        grid.classList.toggle("is-fav", state.favoritesOnly);
        grid.innerHTML = items
          .map(function (t) {
            var fav = isFav(t.id);
            return (
              '<mai-feed-item id="' +
              escapeHtml(t.id) +
              '" cover="' +
              escapeHtml(t.cover) +
              '">' +
              '<button slot="fav" type="button" class="inspire-card-fav' +
              (fav ? " is-on" : "") +
              '" data-fav="' +
              escapeHtml(t.id) +
              '" aria-pressed="' +
              (fav ? "true" : "false") +
              '" aria-label="' +
              (fav ? "已收藏" : "收藏") +
              '">' +
              (fav ? ICON_STAR_FILL : ICON_STAR) +
              "</button></mai-feed-item>"
            );
          })
          .join("");
        // 直接设置组件标题，避免原生 title 提示遮挡封面。
        grid.querySelectorAll("mai-feed-item").forEach(function (card, index) {
          card.heading = items[index].name;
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
      stopFlip();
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
      syncStuck();
    }

    root.addEventListener("scroll", syncStuck, { passive: true });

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
        state.favoritesOnly = true;
        state.category = "";
        root.scrollTop = 0;
        render();
        return;
      }
      if (e.target.closest("[data-inspire-back]")) {
        state.favoritesOnly = false;
        state.category = "";
        root.scrollTop = 0;
        render();
        return;
      }
      var chip = e.target.closest("[data-cat]");
      if (chip && root.contains(chip)) {
        state.category = chip.getAttribute("data-cat") || "";
        root.scrollTop = 0;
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
      var browse = e.target.closest("[data-inspire-browse]");
      if (browse) {
        state.favoritesOnly = false;
        state.category = "";
        root.scrollTop = 0;
        render();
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

    root.addEventListener("activate", function (e) {
      var item = e.target && e.target.closest ? e.target.closest("mai-feed-item") : null;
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
