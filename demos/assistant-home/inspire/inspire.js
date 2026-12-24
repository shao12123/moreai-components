/* MoreAI inspire community: tabs, filters, favorites, preview dialog. */
(function (global) {
  var STORAGE_KEY = "desktop-inspire-favorites";
  var AUTOPLAY_MS = 1400;
  var CATEGORIES = [
    { id: "", label: "全部" },
    { id: "funding-proposal", label: "融资与提案" },
    { id: "strategy-analysis", label: "策略与分析" },
    { id: "org-ops", label: "组织与运营" },
    { id: "brand-work", label: "品牌与作品" },
    { id: "go-to-market", label: "发布与推广" },
  ];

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
    var state = {
      favoritesOnly: false,
      category: "",
      query: "",
      favIds: loadFavIds(),
      previewId: null,
      page: 0,
      downloadStatus: "idle",
    };
    var flipTimers = {};
    var downloadTimer = 0;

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

    function isFav(id) {
      return state.favIds.indexOf(id) >= 0;
    }

    function slidesOf(t) {
      var list = t.previews && t.previews.length ? t.previews.slice() : [t.cover];
      while (list.length < 4) list.push(t.cover);
      return list;
    }

    function stopFlip(id) {
      if (flipTimers[id]) {
        clearInterval(flipTimers[id]);
        delete flipTimers[id];
      }
    }

    function stopAllFlips() {
      Object.keys(flipTimers).forEach(stopFlip);
    }

    function setCoverSlide(cover, slides, index) {
      var img = cover.querySelector("img");
      if (!img) return;
      var safe = ((index % slides.length) + slides.length) % slides.length;
      cover.dataset.slide = String(safe);
      img.src = slides[safe];
    }

    function startFlip(cover) {
      var id = cover.getAttribute("data-flip");
      var t = byId(id);
      if (!t) return;
      var slides = slidesOf(t);
      if (slides.length <= 1) return;
      stopFlip(id);
      flipTimers[id] = setInterval(function () {
        var cur = Number(cover.dataset.slide || 0);
        setCoverSlide(cover, slides, cur + 1);
      }, AUTOPLAY_MS);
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

    function filtered() {
      var q = state.query.trim().toLowerCase();
      return templates.filter(function (t) {
        if (state.favoritesOnly && !isFav(t.id)) return false;
        if (!state.favoritesOnly && state.category && t.category !== state.category) return false;
        if (!q) return true;
        return (t.name + " " + (t.description || "")).toLowerCase().indexOf(q) >= 0;
      });
    }

    function syncSearchUi() {
      if (search && search.value !== state.query) search.value = state.query;
      if (search) {
        search.placeholder = state.favoritesOnly ? "搜索灵感" : "搜索模板";
        if (search.setAttribute) search.setAttribute("aria-label", search.placeholder);
      }
    }

    var lens, highlight;
    var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (chips) {
      highlight = document.createElement("span");
      highlight.setAttribute("data-glass-highlight", "");
      highlight.setAttribute("aria-hidden", "true");
      CATEGORIES.forEach(function (category) {
        var item = document.createElement("mai-chip");
        item.dataset.cat = category.id;
        item.textContent = category.label;
        chips.appendChild(item);
      });
      // The renderer caches its backdrop colour when it measures the pill.
      new MutationObserver(function () {
        if (lens && !chips.hidden) lens.sync(false);
      }).observe(document.documentElement, {attributes:true, attributeFilter:["class"]});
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
        buttons[index].focus({preventScroll:true});
        buttons[index].click();
      });
    }

    function renderChips() {
      if (!chips) return;
      var viewport = chips.parentElement;
      var wasHidden = viewport.hidden;
      viewport.hidden = chips.hidden = state.favoritesOnly;
      if (chips.hidden) return;
      var previous = chips.querySelector("mai-chip[selected]");
      if (!wasHidden && previous && previous.dataset.cat === state.category) return;
      var selected;
      chips.querySelectorAll("mai-chip").forEach(function (item) {
        item.toggleAttribute("selected", item.dataset.cat === state.category);
        if (item.hasAttribute("selected")) selected = item;
      });
      selected.updateComplete.then(function () {
        if (chips.hidden || !selected.selected) return;
        var button = selected.querySelector("button");
        var old = highlight.getBoundingClientRect();
        button.prepend(highlight);
        var animate = !!previous && !wasHidden && !reducedMotion.matches;
        if (lens === undefined) {
          lens = global.CategoryGlass?.attach(chips.querySelector("canvas")) || null;
        } else if (lens) lens.sync(animate);
        if (!lens && animate && old.width) {
          var rect = button.getBoundingClientRect();
          highlight.animate([{transform:"translateX("+(old.left-rect.left)+"px)",width:old.width+"px"},
            {transform:"translateX(0)",width:rect.width+"px"}],{duration:300,easing:"ease-out"});
        }
        var x = selected.offsetLeft, left = viewport.scrollLeft;
        var gutter = parseFloat(getComputedStyle(viewport).paddingLeft);
        var visibleWidth = viewport.clientWidth - 2 * gutter;
        var target = Math.max(x + selected.offsetWidth + 4 - visibleWidth, Math.min(left, x - 4));
        viewport.scrollTo({left:target,behavior:animate ? "smooth" : "instant"});
      });
    }

    function renderGrid() {
      stopAllFlips();
      var items = filtered();
      var favEmpty = state.favoritesOnly && !state.query.trim() && items.length === 0;
      if (empty) empty.hidden = !favEmpty;
      if (miss) miss.hidden = favEmpty || items.length > 0;
      if (grid) {
        grid.hidden = favEmpty || items.length === 0;
        grid.classList.toggle("is-fav", state.favoritesOnly);
        grid.innerHTML = items
          .map(function (t) {
            var fav = isFav(t.id);
            return (
              '<mai-feed-item id="' +
              escapeHtml(t.id) +
              '" title="' +
              escapeHtml(t.name) +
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
        grid.querySelectorAll("[data-flip]").forEach(function (cover) {
          cover.addEventListener("pointerenter", function () {
            startFlip(cover);
          });
          cover.addEventListener("pointerleave", function () {
            var id = cover.getAttribute("data-flip");
            stopFlip(id);
            var item = byId(id);
            if (item) setCoverSlide(cover, slidesOf(item), 0);
          });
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
      if (desc) desc.textContent = t.description || "这个模板还没有简介";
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
      root.querySelectorAll("[data-inspire-tab]").forEach(function (btn) {
        var fav = btn.getAttribute("data-inspire-tab") === "favorites";
        var on = state.favoritesOnly === fav;
        btn.classList.toggle("is-on", on);
        if ("selected" in btn) btn.selected = on;
        else btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      syncSearchUi();
      renderChips();
      renderGrid();
    }

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-inspire-tab]");
      if (tab && root.contains(tab)) {
        state.favoritesOnly = tab.getAttribute("data-inspire-tab") === "favorites";
        if (state.favoritesOnly) state.category = "";
        render();
        return;
      }
      var chip = e.target.closest("[data-cat]");
      if (chip && root.contains(chip)) {
        state.favoritesOnly = false;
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

  global.MoreAIInspire = { mount: mount, CATEGORIES: CATEGORIES };
})(typeof window !== "undefined" ? window : this);
