(function () {
  function scriptBase() {
    var scripts = document.querySelectorAll('script[src*="partials.js"]');
    var el = scripts[scripts.length - 1];
    if (!el || !el.src) return new URL("../", window.location.href).href;
    return el.src.replace(/js\/partials\.js(?:\?.*)?$/, "");
  }

  var ROOT = scriptBase();
  var cache = Object.create(null);

  function inlineSource(name) {
    var bag = window.MoreAIPartialSources;
    if (!bag || typeof bag[name] !== "string") return null;
    return bag[name];
  }

  function fetchText(url) {
    if (cache[url]) return cache[url];
    cache[url] = fetch(url).then(function (res) {
      if (!res.ok) throw new Error("partial fetch failed: " + url + " (" + res.status + ")");
      return res.text();
    });
    return cache[url];
  }

  function loadSource(name, fileUrl) {
    var inline = inlineSource(name);
    if (inline != null) return Promise.resolve(inline);
    return fetchText(fileUrl);
  }

  function rewriteAssets(html) {
    return html.split("__ROOT__/").join(ROOT);
  }

  function applyHostAttrs(host, root) {
    var state = host.getAttribute("data-partial-state");
    if (state === "collapsed" || state === "expanded") {
      var collapsed = state === "collapsed";
      root.classList.toggle("is-collapsed", collapsed);
      root.setAttribute("data-state", state);
      if (!collapsed) root.classList.remove("is-hover");
      var expand = root.querySelector("[data-sidebar-expand]");
      var collapse = root.querySelector("[data-sidebar-collapse]");
      var org = root.querySelector("[data-sidebar-org]");
      if (expand) expand.hidden = !collapsed;
      if (collapse) collapse.hidden = collapsed;
      if (org) {
        var api = globalThis.__MAI_I18N__;
        var expandLabel = api && api.t ? api.t("sidebar.expand") : "展开侧栏";
        var orgLabel = api && api.t ? api.t("sidebar.org") : "组织";
        if (!expandLabel || expandLabel === "sidebar.expand") expandLabel = "展开侧栏";
        if (!orgLabel || orgLabel === "sidebar.org") orgLabel = "组织";
        org.setAttribute("aria-label", collapsed ? expandLabel : orgLabel);
      }
    }

    var extraClass = host.getAttribute("data-partial-class");
    if (extraClass) {
      extraClass.split(/\s+/).forEach(function (c) {
        if (c) root.classList.add(c);
      });
    }

    if (host.getAttribute("style")) {
      root.style.cssText += (root.style.cssText ? ";" : "") + host.getAttribute("style");
    }

    var label = host.getAttribute("aria-label");
    if (label) root.setAttribute("aria-label", label);
  }

  function ensureToolbarIcons() {
    if (document.getElementById("icon-AIzhushou")) return Promise.resolve();
    return loadSource("toolbar-icons", ROOT + "partials/toolbar-icons.svg").then(function (svg) {
      var wrap = document.createElement("div");
      wrap.innerHTML = svg.trim();
      var node = wrap.firstElementChild;
      if (node) document.body.insertBefore(node, document.body.firstChild);
    });
  }

  function mountOne(host) {
    var name = host.getAttribute("data-partial");
    if (!name) return Promise.resolve();
    var url = ROOT + "partials/" + name + ".html";
    var chain = name === "toolbar" ? ensureToolbarIcons() : Promise.resolve();
    return chain
      .then(function () {
        return loadSource(name, url);
      })
      .then(function (html) {
        var wrap = document.createElement("div");
        wrap.innerHTML = rewriteAssets(html.trim());
        var root = wrap.firstElementChild;
        if (!root) throw new Error("empty partial: " + name);
        applyHostAttrs(host, root);
        host.replaceWith(root);
        if (root.matches("[data-sidebar]") && window.MoreAISidebar && typeof window.MoreAISidebar.init === "function") {
          window.MoreAISidebar.init(root);
        }
        return root;
      });
  }

  function mount(root) {
    var scope = root || document;
    var hosts = Array.prototype.slice.call(scope.querySelectorAll("[data-partial]"));
    if (!hosts.length) return Promise.resolve([]);
    return Promise.all(hosts.map(mountOne));
  }

  function boot() {
    mount()
      .then(function () {
        document.dispatchEvent(new CustomEvent("moreai-partials-ready"));
      })
      .catch(function (err) {
        console.error("[MoreAIPartials]", err);
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.MoreAIPartials = {
    root: ROOT,
    mount: mount,
    mountOne: mountOne,
  };
})();
