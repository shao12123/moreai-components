/* MoreAI market browse: experts / skills / connectors + preview. No install APIs. */
(function (global) {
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

  function mount(root, data) {
    if (!root || !data) return null;
    var params = new URLSearchParams(location.search);
    var state = {
      tab: params.get("tab") || "experts",
      query: "",
      kind: "expert",
      preview: null,
    };
    if (["experts", "skills", "connectors"].indexOf(state.tab) < 0) state.tab = "experts";

    var grid = root.querySelector("[data-market-grid]");
    var scenes = root.querySelector("[data-market-scenes]");
    var subtabs = root.querySelector("[data-market-subtabs]");
    var empty = root.querySelector("[data-market-empty]");
    var dialog = root.querySelector("[data-market-dialog]");
    var search = root.querySelector("[data-market-search]");

    function list() {
      var bag = data[state.tab] || [];
      var q = state.query.trim().toLowerCase();
      return bag.filter(function (item) {
        if (state.tab === "experts" && state.kind && item.kind && item.kind !== state.kind) return false;
        if (!q) return true;
        return (item.title + " " + item.description).toLowerCase().indexOf(q) >= 0;
      });
    }

    function renderTabs() {
      root.setAttribute("data-tab", state.tab);
      root.querySelectorAll("[data-market-tab]").forEach(function (btn) {
        var on = btn.getAttribute("data-market-tab") === state.tab;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      if (scenes) scenes.hidden = state.tab !== "experts" || !!state.query.trim();
      if (subtabs) {
        subtabs.hidden = state.tab !== "experts";
        subtabs.querySelectorAll("[data-kind]").forEach(function (btn) {
          btn.classList.toggle("is-on", btn.getAttribute("data-kind") === state.kind);
        });
      }
    }

    function renderGrid() {
      var items = list();
      if (empty) empty.hidden = items.length > 0;
      if (!grid) return;
      grid.hidden = items.length === 0;
      grid.innerHTML = items
        .map(function (item) {
          var icon =
            item.iconUrl
              ? '<img src="' + item.iconUrl + '" alt="">'
              : (item.iconText || item.title.slice(0, 1));
          return (
            '<button type="button" class="market-card" data-preview="' +
            item.id +
            '">' +
            '<span class="market-card-icon">' +
            icon +
            "</span>" +
            '<span class="market-card-body"><strong>' +
            item.title +
            "</strong><p>" +
            item.description +
            "</p></span>" +
            '<span class="market-card-add" data-add="' +
            item.id +
            '">添加</span>' +
            "</button>"
          );
        })
        .join("");
    }

    function findItem(id) {
      var tabs = ["experts", "skills", "connectors"];
      for (var t = 0; t < tabs.length; t++) {
        var bag = data[tabs[t]] || [];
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
      var desc = dialog.querySelector("[data-preview-desc]");
      if (icon) {
        icon.innerHTML = item.iconUrl
          ? '<img src="' + item.iconUrl + '" alt="">'
          : item.iconText || item.title.slice(0, 1);
      }
      if (title) title.textContent = item.title;
      if (desc) desc.textContent = item.description;
    }

    function closePreview() {
      state.preview = null;
      if (dialog) dialog.hidden = true;
    }

    function syncUrl() {
      var url = new URL(location.href);
      url.searchParams.set("tab", state.tab);
      history.replaceState(null, "", url);
    }

    function render() {
      renderTabs();
      renderGrid();
      syncUrl();
    }

    root.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-market-tab]");
      if (tab && root.contains(tab)) {
        state.tab = tab.getAttribute("data-market-tab");
        render();
        return;
      }
      var kind = e.target.closest("[data-kind]");
      if (kind && root.contains(kind)) {
        state.kind = kind.getAttribute("data-kind");
        render();
        return;
      }
      var add = e.target.closest("[data-add]");
      if (add && root.contains(add)) {
        e.preventDefault();
        e.stopPropagation();
        toast(root, "添加仅为示意，不接安装接口");
        return;
      }
      var card = e.target.closest("[data-preview]");
      if (card && root.contains(card)) {
        openPreview(card.getAttribute("data-preview"));
        return;
      }
      if (e.target.closest("[data-market-close]") || e.target === dialog) {
        closePreview();
        return;
      }
      if (e.target.closest("[data-market-add-preview]") && state.preview) {
        toast(root, "添加仅为示意，不接安装接口");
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
      if (e.key === "Escape" && state.preview) closePreview();
    });

    render();
    return { render: render };
  }

  global.MoreAIMarket = { mount: mount };
})(typeof window !== "undefined" ? window : this);
