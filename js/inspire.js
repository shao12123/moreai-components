/* MoreAI inspire community: tabs, filters, favorites, preview dialog. */
(function (global) {
  var STORAGE_KEY = "desktop-inspire-favorites";
  var CATEGORIES = [
    { id: "", label: "全部" },
    { id: "funding-proposal", label: "融资与提案" },
    { id: "strategy-analysis", label: "策略与分析" },
    { id: "org-ops", label: "组织与运营" },
    { id: "brand-work", label: "品牌与作品" },
    { id: "go-to-market", label: "发布与推广" },
  ];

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

  function mount(root, templates) {
    if (!root || !templates || !templates.length) return null;
    var state = {
      favoritesOnly: false,
      category: "",
      query: "",
      favIds: loadFavIds(),
      previewId: null,
      page: 0,
    };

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
              '<button type="button" class="inspire-card-hit" data-open="' +
              t.id +
              '" aria-label="预览 ' +
              t.name +
              '">' +
              '<span class="inspire-card-cover">' +
              '<img src="' +
              t.cover +
              '" alt="">' +
              '<span class="inspire-card-fav' +
              (fav ? " is-on" : "") +
              '" data-fav="' +
              t.id +
              '" role="button" tabindex="0" aria-pressed="' +
              fav +
              '" aria-label="' +
              (fav ? "已收藏" : "收藏") +
              '">' +
              (fav ? "★" : "☆") +
              "</span>" +
              "</span>" +
              '<p class="inspire-card-title">' +
              t.name +
              "</p>" +
              "</button>" +
              "</div>"
            );
          })
          .join("");
      }
    }

    function slidesOf(t) {
      var list = t.previews && t.previews.length ? t.previews.slice() : [t.cover];
      while (list.length < 4) list.push(t.cover);
      return list;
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
        favBtn.textContent = fav ? "★" : "☆";
      }
      if (prev) prev.hidden = state.page <= 0;
      if (next) next.hidden = state.page >= slides.length - 1;
    }

    function openPreview(id) {
      state.previewId = id;
      state.page = 0;
      syncPreview();
    }

    function closePreview() {
      state.previewId = null;
      if (dialog) dialog.hidden = true;
    }

    function render() {
      root.querySelectorAll("[data-inspire-tab]").forEach(function (btn) {
        var fav = btn.getAttribute("data-inspire-tab") === "favorites";
        btn.classList.toggle("is-on", state.favoritesOnly === fav);
      });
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
      var open = e.target.closest("[data-open]");
      if (open && root.contains(open)) {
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
      if (e.target.closest("[data-inspire-use]") && state.previewId) {
        toast(root, "已选用模板（示意，不跳转对话）");
        closePreview();
      }
    });

    if (search) {
      search.addEventListener("input", function () {
        state.query = search.value || "";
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
