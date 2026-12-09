/**
 * MoreAI 工作台分栏：开合 + 拖缝。
 * MoreAIChatStage.mount(root) / setOpen(stage, open) / setPanelWidth(stage, px|null)
 */
(function () {
  var PPT_PANEL_MIN = 340;
  var CONV_MIN = 340;
  var PPT_GAP = 8;

  function stageEl(root) {
    if (!root) return null;
    if (root.matches && root.matches("[data-chat-stage]")) return root;
    return root.querySelector ? root.querySelector("[data-chat-stage]") : null;
  }

  function splitEl(stage) {
    return stage && stage.querySelector("[data-stage-split]");
  }

  function panelEl(stage) {
    return stage && (stage.querySelector("[data-stage-panel]") || stage.querySelector(".chat-stage-panel"));
  }

  function handleEl(stage) {
    return stage && stage.querySelector("[data-stage-handle]");
  }

  function applySavedWidth(stage, width) {
    if (!stage) return;
    if (width == null) {
      stage.removeAttribute("data-user-sized");
      stage.style.removeProperty("--ppt-sidebar-width");
      return;
    }
    stage.setAttribute("data-user-sized", "true");
    stage.style.setProperty("--ppt-sidebar-width", width + "px");
  }

  function clampPanelWidth(width, stageWidth) {
    var max = stageWidth - PPT_GAP - CONV_MIN;
    return Math.min(Math.max(max, PPT_PANEL_MIN), Math.max(PPT_PANEL_MIN, width));
  }

  function isOpen(stage) {
    var split = splitEl(stage);
    return !!(split && split.getAttribute("data-open") === "true");
  }

  function setOpen(stage, open) {
    if (!stage) return;
    var split = splitEl(stage);
    var panel = panelEl(stage);
    var handle = handleEl(stage);
    var on = !!open;
    if (split) split.setAttribute("data-open", on ? "true" : "false");
    if (handle) handle.hidden = !on;
    if (panel) panel.hidden = !on;
    var root = stage.closest(".app") || stage.closest("[data-chat-stage-root]") || document.documentElement;
    if (root && root.classList) root.classList.toggle("is-preview", on);
    stage.querySelectorAll("[data-open-stage]").forEach(function (btn) {
      btn.hidden = on;
    });
    stage.dispatchEvent(
      new CustomEvent("moreai-chat-stage", {
        bubbles: true,
        detail: { open: on },
      })
    );
  }

  function setPanelWidth(stage, width) {
    applySavedWidth(stage, width == null ? null : clampPanelWidth(width, stage.clientWidth || window.innerWidth));
  }

  function bindResize(stage) {
    var handle = handleEl(stage);
    var panel = panelEl(stage);
    if (!handle || !panel || handle.dataset.stageResizeBound === "1") return;
    handle.dataset.stageResizeBound = "1";
    var saved = null;

    handle.addEventListener("mousedown", function (event) {
      if (!isOpen(stage)) return;
      event.preventDefault();
      var startX = event.clientX;
      var startWidth = panel.getBoundingClientRect().width;
      var pending = startWidth;
      var rafId = 0;
      var mask = document.createElement("div");
      mask.className = "chat-stage-resize-mask";
      document.body.appendChild(mask);
      panel.style.pointerEvents = "none";
      stage.setAttribute("data-resizing", "true");

      var flush = function () {
        rafId = 0;
        saved = pending;
        applySavedWidth(stage, saved);
      };

      var onMove = function (moveEvent) {
        var stageWidth = stage.clientWidth || window.innerWidth;
        pending = clampPanelWidth(startWidth + (startX - moveEvent.clientX), stageWidth);
        if (rafId === 0) rafId = window.requestAnimationFrame(flush);
      };

      var onUp = function () {
        if (rafId !== 0) window.cancelAnimationFrame(rafId);
        saved = pending;
        applySavedWidth(stage, saved);
        stage.removeAttribute("data-resizing");
        panel.style.removeProperty("pointer-events");
        document.body.style.removeProperty("cursor");
        document.body.style.removeProperty("user-select");
        if (mask.parentNode) mask.parentNode.removeChild(mask);
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };

      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    });
  }

  function bindToggles(stage) {
    if (stage.dataset.stageToggleBound === "1") return;
    stage.dataset.stageToggleBound = "1";
    stage.querySelectorAll("[data-open-stage]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setOpen(stage, true);
      });
    });
    stage.querySelectorAll("[data-stage-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setOpen(stage, false);
      });
    });
  }

  function mount(root, opts) {
    opts = opts || {};
    var stage = stageEl(root);
    if (!stage) return null;
    bindResize(stage);
    if (opts.bindToggles !== false) bindToggles(stage);
    if (opts.escape !== false && stage.dataset.stageEscapeBound !== "1") {
      stage.dataset.stageEscapeBound = "1";
      window.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && isOpen(stage)) setOpen(stage, false);
      });
    }
    if (typeof opts.open === "boolean") setOpen(stage, opts.open);
    else setOpen(stage, isOpen(stage));
    return {
      stage: stage,
      isOpen: function () {
        return isOpen(stage);
      },
      setOpen: function (open) {
        setOpen(stage, open);
      },
      setPanelWidth: function (width) {
        setPanelWidth(stage, width);
      },
    };
  }

  window.MoreAIChatStage = {
    mount: mount,
    setOpen: setOpen,
    setPanelWidth: setPanelWidth,
    isOpen: isOpen,
    PANEL_MIN: PPT_PANEL_MIN,
    CONV_MIN: CONV_MIN,
    GAP: PPT_GAP,
  };
})();
