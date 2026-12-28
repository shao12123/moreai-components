/* Shared category selector for the inspiration library and resource market. */
(function (global) {
  global.createCategorySwitch = function (chips, key = "cat") {
    var lens;
    var renderedGroup = null;
    var chipRenderToken = 0;
    var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    if (!chips) return function () {};

    var stationary = !!chips.closest(".inspire, .market-page");
    var highlight = document.createElement("span");
    highlight.setAttribute("data-glass-highlight", "");
    highlight.setAttribute("aria-hidden", "true");
    // The spring lens starts on pointerdown, even for a click. In the community
    // use the CSS glass highlight and let a drag select the chip under release.
    if (stationary) {
      chips.addEventListener("pointerdown", function (event) {
        var selected = event.target.closest("mai-chip[selected]");
        if (!selected || event.button !== 0 || !event.isPrimary) return;
        chips.setPointerCapture(event.pointerId);
        function release(up) {
          if (up.pointerId !== event.pointerId) return;
          chips.removeEventListener("pointerup", release);
          chips.removeEventListener("lostpointercapture", release);
          if (up.type !== "pointerup" || Math.abs(up.clientX - event.clientX) < 6) return;
          var target = document.elementFromPoint(up.clientX, up.clientY)?.closest(".mai-chip-btn");
          if (target && chips.contains(target) && !selected.contains(target)) target.click();
        }
        chips.addEventListener("pointerup", release);
        chips.addEventListener("lostpointercapture", release);
      });
    }

    // The renderer caches its backdrop colour when it measures the pill.
    new MutationObserver(function () {
      if (lens && chips.getClientRects().length) lens.sync(false);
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

    return function renderChips(groupKey, options, value) {
      var viewport = chips.parentElement;
      var groupChanged = renderedGroup !== groupKey;
      var previous = groupChanged ? null : chips.querySelector("mai-chip[selected]");

      if (groupChanged) {
        if (highlight.parentNode) highlight.parentNode.removeChild(highlight);
        Array.from(chips.querySelectorAll("mai-chip")).forEach(function (node) {
          node.remove();
        });
        options.forEach(function (category) {
          var item = document.createElement("mai-chip");
          item.dataset[key] = category.id;
          item.textContent = category.label;
          chips.appendChild(item);
        });
        renderedGroup = groupKey;
        viewport.scrollLeft = 0;
      } else if (previous && previous.dataset[key] === value && highlight.isConnected) {
        return;
      }

      var selected = null;
      chips.querySelectorAll("mai-chip").forEach(function (item) {
        var match = item.dataset[key] === value;
        item.toggleAttribute("selected", match);
        if (match) selected = item;
      });
      if (!selected) {
        selected = chips.querySelector("mai-chip");
        if (!selected) return;
        selected.setAttribute("selected", "");
      }

      var token = ++chipRenderToken;
      Promise.resolve(selected.updateComplete).then(function () {
        if (token !== chipRenderToken || chips.hidden || !selected.selected) return;
        var button = selected.querySelector("button");
        if (!button) return;
        var old = highlight.getBoundingClientRect();
        button.prepend(highlight);
        var animate = !!previous && !groupChanged && !reducedMotion.matches;
        if (!stationary && lens === undefined) {
          lens = global.CategoryGlass?.attach(chips.querySelector("canvas")) || null;
        } else if (lens) {
          lens.sync(animate);
        }
        if (stationary && animate) {
          highlight.animate([{ opacity: 0.75 }, { opacity: 1 }], { duration: 100, easing: "ease-out" });
        } else if (!lens && animate && old.width) {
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
    };
  };
})(window);
