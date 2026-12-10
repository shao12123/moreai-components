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

  var ICON_STAR =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5l2.7 6.2 6.7.6-5.1 4.4 1.5 6.5L12 16.9 6.2 20.2l1.5-6.5L2.6 9.3l6.7-.6L12 2.5zm0 3.4l-1.7 3.9-4.2.4 3.2 2.7-.9 4.1L12 14.8l3.6 2.2-.9-4.1 3.2-2.7-4.2-.4L12 5.9z" fill="currentColor"/></svg>';
  var ICON_STAR_FILL =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.82 6.48 7.03.63-5.3 4.58 1.6 6.86L12 17.4l-6.15 3.65 1.6-6.86-5.3-4.58 7.03-.63L12 2.5z"/></svg>';
  var ICON_DOWNLOAD =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CHECK =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5 10 17.5 19 7.5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SPIN =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3a9 9 0 1 1-9 9" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';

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
    var el = root.querySelector("[data-inspire-toast]");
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

  function mount(root, templates) {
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
    var searchWrap = root.querySelector(".inspire-search");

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
      if (searchWrap) searchWrap.classList.toggle("is-filled", Boolean(state.query.trim()));
      if (search && search.value !== state.query) search.value = state.query;
      if (search) {
        search.placeholder = state.favoritesOnly ? "搜索灵感" : "搜索模板";
        search.setAttribute("aria-label", search.placeholder);
      }
    }

    function renderChips() {
      if (!chips) return;
      chips.hidden = state.favoritesOnly;
      if (state.favoritesOnly) return;
      chips.innerHTML = CATEGORIES.map(function (c) {
        return (
          '<button type="button" class="inspire-chip' +
          (state.category === c.id ? " is-on" : "") +
          '" data-cat="' +
          c.id +
          '">' +
          c.label +
          "</button>"
        );
      }).join("");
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
              '<div class="inspire-card" data-id="' +
              t.id +
              '">' +
              '<div class="inspire-card-cover" data-open="' +
              t.id +
              '" data-flip="' +
              t.id +
              '" data-slide="0" role="button" tabindex="0" aria-label="预览 ' +
              escapeHtml(t.name) +
              '">' +
              '<img src="' +
              t.cover +
              '" alt="">' +
              '<button type="button" class="inspire-card-fav' +
              (fav ? " is-on" : "") +
              '" data-fav="' +
              t.id +
              '" aria-pressed="' +
              fav +
              '" aria-label="' +
              (fav ? "已收藏" : "收藏") +
              '">' +
              (fav ? ICON_STAR_FILL : ICON_STAR) +
              "</button>" +
              "</div>" +
              '<button type="button" class="inspire-card-title" data-open="' +
              t.id +
              '" title="' +
              escapeHtml(t.name) +
              '">' +
              escapeHtml(t.name) +
              "</button>" +
              "</div>"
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
        favBtn.innerHTML = fav ? ICON_STAR_FILL : ICON_STAR;
      }
      if (dlBtn) {
        dlBtn.classList.toggle("is-busy", state.downloadStatus === "busy");
        dlBtn.classList.toggle("is-success", state.downloadStatus === "success");
        dlBtn.disabled = state.downloadStatus === "busy";
        if (state.downloadStatus === "busy") dlBtn.innerHTML = ICON_SPIN;
        else if (state.downloadStatus === "success") dlBtn.innerHTML = ICON_CHECK;
        else dlBtn.innerHTML = ICON_DOWNLOAD;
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
        btn.classList.toggle("is-on", state.favoritesOnly === fav);
        btn.setAttribute("aria-selected", state.favoritesOnly === fav ? "true" : "false");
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
      var clear = e.target.closest("[data-inspire-clear]");
      if (clear && root.contains(clear)) {
        state.query = "";
        if (search) search.value = "";
        render();
        search && search.focus();
        return;
      }
      var open = e.target.closest("[data-open]");
      if (open && root.contains(open) && !e.target.closest("[data-fav]")) {
        openPreview(open.getAttribute("data-open"));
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
        toast(root, "已选用模板（示意，不跳转对话）");
        closePreview();
      }
    });

    root.addEventListener("keydown", function (e) {
      var cover = e.target.closest(".inspire-card-cover[data-open]");
      if (cover && root.contains(cover) && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        openPreview(cover.getAttribute("data-open"));
      }
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value || "";
        syncSearchUi();
        renderChips();
        renderGrid();
        root.querySelectorAll("[data-inspire-tab]").forEach(function (btn) {
          var fav = btn.getAttribute("data-inspire-tab") === "favorites";
          btn.classList.toggle("is-on", state.favoritesOnly === fav);
        });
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
