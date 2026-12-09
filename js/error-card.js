/* MoreAI error card: close + recovered auto-dismiss. */
(function (global) {
  var RECOVERED_MS = 1000;

  function dismiss(wrap) {
    if (!wrap) return;
    wrap.classList.add("is-dismissed");
    wrap.setAttribute("hidden", "");
    var card = wrap.querySelector(".net-card");
    if (card) card.dispatchEvent(new CustomEvent("moreai-net-dismiss", { bubbles: true }));
  }

  function bindClose(btn) {
    if (!btn || btn.__moreaiNetBound) return;
    btn.__moreaiNetBound = true;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      dismiss(btn.closest(".net-wrap"));
    });
  }

  function scheduleRecovered(wrap) {
    if (!wrap || !wrap.querySelector(".net-card.recovered")) return;
    if (wrap.__moreaiRecoverTimer) return;
    wrap.__moreaiRecoverTimer = setTimeout(function () {
      dismiss(wrap);
    }, RECOVERED_MS);
  }

  function mount(wrap) {
    if (!wrap) return null;
    wrap.querySelectorAll(".net-x").forEach(bindClose);
    scheduleRecovered(wrap);
    return wrap;
  }

  function mountAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll(".net-wrap").forEach(mount);
  }

  global.MoreAIErrorCard = {
    mount: mount,
    mountAll: mountAll,
    dismiss: dismiss,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mountAll(document);
    });
  } else {
    mountAll(document);
  }
})(typeof window !== "undefined" ? window : this);
