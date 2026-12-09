/* MoreAI file card: hover rail, select, disabled, attach remove. */
(function (global) {
  function isDisabled(card) {
    return (
      card.classList.contains("is-disabled") ||
      card.getAttribute("aria-disabled") === "true" ||
      card.hasAttribute("disabled")
    );
  }

  function setSelected(card, on) {
    card.classList.toggle("is-selected", !!on);
    if (card.hasAttribute("aria-pressed") || card.getAttribute("role") === "button") {
      card.setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  function bindRail(card) {
    if (card.classList.contains("file-card--attach")) return;
    var setRail = function (on) {
      if (isDisabled(card)) return;
      card.classList.toggle("is-rail-on", on);
    };
    card.addEventListener("mouseenter", function () {
      setRail(true);
    });
    card.addEventListener("mouseleave", function () {
      setRail(false);
    });
    card.addEventListener("focusin", function () {
      setRail(true);
    });
    card.addEventListener("focusout", function (e) {
      if (!card.contains(e.relatedTarget)) setRail(false);
    });
  }

  function mount(card, opts) {
    if (!card) return card;
    if (opts) {
      card.__moreaiFileCardOpts = Object.assign({}, card.__moreaiFileCardOpts || {}, opts);
    } else if (!card.__moreaiFileCardOpts) {
      card.__moreaiFileCardOpts = {};
    }
    if (card.__moreaiFileCardBound) return card;
    card.__moreaiFileCardBound = true;

    bindRail(card);

    var activate = function () {
      if (isDisabled(card)) return;
      var o = card.__moreaiFileCardOpts || {};
      if (typeof o.onActivate === "function") {
        o.onActivate(card);
        return;
      }
      var selectable = o.selectable !== false && !card.classList.contains("file-card--attach");
      if (selectable) setSelected(card, !card.classList.contains("is-selected"));
      card.dispatchEvent(new CustomEvent("file-card:activate", { bubbles: true, detail: { card: card } }));
    };

    card.addEventListener("click", function (e) {
      if (e.target.closest("[data-file-download], [data-file-remove]")) return;
      activate();
    });

    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest("[data-file-download], [data-file-remove]")) return;
        e.preventDefault();
        activate();
      }
    });

    var dl = card.querySelector("[data-file-download]");
    if (dl) {
      dl.addEventListener("click", function (e) {
        e.stopPropagation();
        var o = card.__moreaiFileCardOpts || {};
        if (typeof o.onDownload === "function") o.onDownload(card, e);
      });
    }

    var remove = card.querySelector("[data-file-remove]");
    if (remove) {
      remove.addEventListener("click", function (e) {
        e.stopPropagation();
        var o = card.__moreaiFileCardOpts || {};
        if (typeof o.onRemove === "function") o.onRemove(card, e);
        else card.dispatchEvent(new CustomEvent("file-card:remove", { bubbles: true, detail: { card: card } }));
      });
    }

    return card;
  }

  function mountAll(scope, opts) {
    var root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll("[data-file-card]").forEach(function (card) {
      mount(card, opts);
    });
  }

  global.MoreAIFileCard = {
    mount: mount,
    mountAll: mountAll,
    setSelected: setSelected,
    isDisabled: isDisabled,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mountAll(document);
    });
  } else {
    mountAll(document);
  }
})(typeof window !== "undefined" ? window : this);
