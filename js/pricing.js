/* MoreAI pricing modal browse. No checkout APIs. */
(function (global) {
  var PLANS = [
    {
      id: "free",
      name: "Free",
      badge: "Free",
      badgeTone: "default",
      blurb: "Try generation and preview",
      monthly: { price: "$0", period: "/ forever", credits: "Up to 300 credits per month" },
      yearly: { price: "$0", period: "/ forever", credits: "Up to 300 credits per month" },
      cta: "Your current plan",
      tone: "muted",
      disabled: true,
      features: [
        "Browse all templates (no generate-from-template)",
        "Preview the first 3 pages only",
        "Basic copy polish and images",
        "No PPT or template source download",
      ],
    },
    {
      id: "starter",
      name: "Starter",
      badge: "For getting started",
      badgeTone: "default",
      blurb: "Unlock full generation and PPT download",
      monthly: { price: "$9.9", period: "/ month", credits: "1,200 credits per month" },
      yearly: { price: "$99", period: "/ year", credits: "1,200 credits per month" },
      cta: "Upgrade Starter",
      tone: "outline",
      features: [
        "Full PPT generation",
        "Download PPT (.pptx / PDF)",
        "Generate and download from standard templates",
        "Turn one document into a PPT",
        "Standard generation queue",
      ],
    },
    {
      id: "standard",
      name: "Standard",
      badge: "For professional delivery",
      badgeTone: "default",
      blurb: "High-volume commercial decks and deeper polish",
      monthly: { price: "$49.9", period: "/ month", credits: "7,500 credits per month" },
      yearly: { price: "$499", period: "/ year", credits: "7,500 credits per month" },
      cta: "Upgrade Standard",
      tone: "primary",
      popular: true,
      features: [
        "Everything in Starter",
        "All premium templates and source downloads",
        "AI charts and data visuals",
        "Custom brand colors, logo, and fonts",
        "Long-document parsing and local edits",
        "Priority generation",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      badge: "Agent Harness",
      badgeTone: "pro",
      blurb: "Agent-Harness automation and advanced workflows",
      monthly: { price: "$199.9", period: "/ month", credits: "36,000 credits per month" },
      yearly: { price: "$1,999", period: "/ year", credits: "36,000 credits per month" },
      cta: "Upgrade Pro",
      tone: "pro",
      features: [
        "Everything in Standard",
        "Agent-Harness multi-step automation",
        "Reusable skills and workflows",
        "Persistent memory and knowledge base",
        "Isolated sandbox and model routing",
        "Team collaboration and usage stats",
      ],
    },
  ];

  var ICON_CHECK =
    '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M10 3 4.5 8.5 2 6" stroke="var(--pricing-check-stroke)" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CLOSE =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/></svg>';

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function toast(root, text) {
    var el = root.querySelector("mai-toast[data-pricing-toast], [data-pricing-toast]");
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

  function closeUserMenuNear(el) {
    var wrap = el && el.closest ? el.closest("[data-user-menu]") : null;
    if (wrap && wrap.classList.contains("is-open")) {
      wrap.classList.remove("is-open");
      var trigger = wrap.querySelector("[data-user-menu-trigger]");
      if (trigger) trigger.setAttribute("aria-expanded", "false");
    }
    if (global.MoreAISidebar && typeof global.MoreAISidebar.closeUserMenus === "function") {
      global.MoreAISidebar.closeUserMenus();
    }
  }

  function mount(root) {
    if (!root) return null;
    var state = { period: "month", open: false };
    var overlay = root.querySelector("[data-pricing-overlay]");
    var grid = root.querySelector("[data-pricing-grid]");
    var toggle = root.querySelector("[data-pricing-toggle]");

    function periodKey() {
      return state.period === "year" ? "yearly" : "monthly";
    }

    function cardHtml(plan) {
      var offer = plan[periodKey()];
      var badgeClass = "pricing-badge" + (plan.badgeTone === "pro" ? " is-pro" : "");
      var features = plan.features
        .map(function (item) {
          return (
            "<li><span class=\"pricing-check\">" +
            ICON_CHECK +
            "</span><span>" +
            escapeHtml(item) +
            "</span></li>"
          );
        })
        .join("");
      var body =
        '<article class="pricing-card">' +
        '<div class="pricing-card-top">' +
        '<div class="pricing-card-title-row"><h3>' +
        escapeHtml(plan.name) +
        '</h3><span class="' +
        badgeClass +
        '">' +
        escapeHtml(plan.badge) +
        "</span></div>" +
        '<p class="pricing-blurb">' +
        escapeHtml(plan.blurb) +
        "</p></div>" +
        '<div class="pricing-price-row"><span class="pricing-price">' +
        escapeHtml(offer.price) +
        '</span><span class="pricing-period">' +
        escapeHtml(offer.period) +
        "</span></div>" +
        '<div class="pricing-actions">' +
        '<button type="button" class="pricing-cta is-' +
        escapeHtml(plan.tone) +
        '" data-pricing-cta="' +
        escapeHtml(plan.id) +
        '"' +
        (plan.disabled ? " disabled" : "") +
        ">" +
        escapeHtml(plan.cta) +
        "</button>" +
        '<div class="pricing-credits">' +
        escapeHtml(offer.credits) +
        "</div></div>" +
        '<div class="pricing-divider"></div>' +
        '<ul class="pricing-features">' +
        features +
        "</ul></article>";

      if (plan.popular) {
        return (
          '<div class="pricing-card-wrap is-popular" data-plan="' +
          escapeHtml(plan.id) +
          '"><div class="pricing-card-shell"><div class="pricing-popular-mark">Most Popular</div>' +
          body +
          "</div></div>"
        );
      }
      return (
        '<div class="pricing-card-wrap" data-plan="' + escapeHtml(plan.id) + '">' + body + "</div>"
      );
    }

    function renderToggle() {
      if (!toggle) return;
      toggle.querySelectorAll("[data-period]").forEach(function (btn) {
        btn.classList.toggle("is-on", btn.getAttribute("data-period") === state.period);
        btn.setAttribute("aria-selected", btn.getAttribute("data-period") === state.period ? "true" : "false");
      });
    }

    function renderGrid() {
      if (!grid) return;
      grid.innerHTML = PLANS.map(cardHtml).join("");
    }

    function open() {
      state.open = true;
      if (overlay) overlay.hidden = false;
    }

    function close() {
      state.open = false;
      if (overlay) overlay.hidden = true;
    }

    function render() {
      renderToggle();
      renderGrid();
    }

    function onDocClick(e) {
      var openEl = e.target.closest("[data-pricing-open], .user-menu-cta.is-upgrade");
      if (openEl) {
        closeUserMenuNear(openEl);
        open();
        return;
      }
      if (!root.contains(e.target)) return;
      var periodBtn = e.target.closest("[data-period]");
      if (periodBtn) {
        state.period = periodBtn.getAttribute("data-period") || "month";
        render();
        return;
      }
      if (e.target.closest("[data-pricing-close]")) {
        close();
        return;
      }
      if (e.target === overlay) {
        close();
        return;
      }
      var cta = e.target.closest("[data-pricing-cta]");
      if (cta && !cta.disabled) {
        toast(root, "升级仅为示意，不接支付接口");
      }
    }

    document.addEventListener("click", onDocClick);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.open) close();
    });

    var closeBtn = root.querySelector("[data-pricing-close]");
    if (closeBtn && !closeBtn.querySelector("svg")) closeBtn.innerHTML = ICON_CLOSE;

    render();
    if (overlay) {
      if (overlay.hasAttribute("hidden") || root.hasAttribute("data-pricing-start-closed")) {
        close();
      } else {
        open();
      }
    }
    return { open: open, close: close, render: render };
  }

  global.MoreAIPricing = { mount: mount, PLANS: PLANS };
})(typeof window !== "undefined" ? window : this);
