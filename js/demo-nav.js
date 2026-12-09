/* Highlight toolbar nav for product demos via body[data-demo-nav]. */
(function () {
  function apply(root) {
    var key = document.body.getAttribute("data-demo-nav");
    if (!key) return;
    var sidebar = (root || document).querySelector("[data-sidebar]");
    if (!sidebar) return;
    sidebar.querySelectorAll("nav .nav-item.is-active").forEach(function (el) {
      el.classList.remove("is-active");
    });
    var target = sidebar.querySelector('[data-nav-id="' + key + '"]');
    if (!target) return;
    target.classList.add("is-active");
    var group = target.closest("[data-nav-group]");
    if (group) group.classList.remove("is-closed");
  }

  function boot() {
    apply(document);
    document.addEventListener("moreai-partials-ready", function () {
      apply(document);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
