/**
 * MoreAI 动态形象（chatdemo AI形象优化 · scheme=2）
 * MoreAIFace.html(state) / mount(root) / setState(el, state)
 */
(function () {
  var STATES = ["idle", "thinking", "streaming", "done", "error"];
  var BOX = 'viewBox="28 27.5 104 104" width="50.0452" height="50.0452"';
  var ORB_SRC = new URL("../assets/moreai-orb.png", document.currentScript && document.currentScript.src
    ? document.currentScript.src
    : window.location.href).href;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pointer = { x: 0, y: 0, on: false, bound: false };
  var blink = { phase: "wait", next: 0, t0: 0, dur: 70, double: false, rest: false };
  var springs = new WeakMap();
  var raf = 0;
  var mountedRoots = [];

  function resolveOrbSrc(custom) {
    if (custom) return custom;
    var base = window.MoreAIFace && window.MoreAIFace.orbSrc;
    return base || ORB_SRC;
  }

  function faceLabel() {
    var api = globalThis.__MAI_I18N__;
    if (!api || typeof api.t !== "function") return "MoreAI";
    var text = api.t("avatar.label");
    return text && text !== "avatar.label" ? text : "MoreAI";
  }

  function html(state, opts) {
    var s = STATES.indexOf(state) >= 0 ? state : "idle";
    var orb = resolveOrbSrc(opts && opts.orbSrc);
    return (
      '<span class="ai-face" data-scheme="2" data-state="' +
      s +
      '" role="img" aria-label="' +
      faceLabel() +
      '">' +
      '<span class="ai-face-rig"><span class="ai-face-art">' +
      '<img class="ai-face-orb" src="' +
      orb +
      '" alt="" width="50.0452" height="50.0452" draggable="false">' +
      '<span class="ai-blink">' +
      '<span class="ai-sclera"><svg class="ai-blob-eyes" ' +
      BOX +
      ' aria-hidden="true"><ellipse cx="65" cy="76" rx="12" ry="14" fill="#F7F7F8"/><ellipse cx="95" cy="76" rx="12" ry="14" fill="#F7F7F8"/></svg></span>' +
      '<span class="ai-pupil"><svg class="ai-blob-eyes" ' +
      BOX +
      ' aria-hidden="true"><ellipse cx="65" cy="76" rx="6" ry="7" fill="#1C1B24"/><ellipse cx="95" cy="76" rx="6" ry="7" fill="#1C1B24"/></svg></span>' +
      "</span>" +
      '<span class="ai-shut"><svg class="ai-blob-eyes" ' +
      BOX +
      ' aria-hidden="true"><g transform="translate(27.9938 36.9991)"><path d="M25.5388 31.0228C26.0094 29.6824 27.5046 28.9721 28.8789 29.4362L47.1257 35.5978C47.6505 35.7751 48.0813 36.0987 48.3876 36.5048C48.6637 36.8272 48.8637 37.2195 48.9523 37.6606C49.2318 39.0535 48.3022 40.4006 46.8767 40.6689L27.9499 44.2311C26.5244 44.4994 25.1426 43.588 24.8631 42.1951C24.5837 40.8022 25.5124 39.4558 26.9378 39.1875L36.4013 37.4056L27.1747 34.2899C25.8005 33.8258 25.0682 32.3633 25.5388 31.0228Z" fill="#fff"/><path d="M79.5195 31.0235C79.0489 29.6831 77.5528 28.9721 76.1785 29.4362L57.9316 35.5984C57.4055 35.7761 56.9738 36.1006 56.6673 36.5081C56.3926 36.8299 56.1942 37.2213 56.1059 37.661C55.8264 39.0538 56.7552 40.401 58.1806 40.6693L77.1075 44.2312C78.533 44.4995 79.9156 43.588 80.1951 42.1952C80.4746 40.8024 79.545 39.4561 78.1196 39.1878L68.6561 37.406L77.8828 34.2905C79.2568 33.8264 79.9899 32.3638 79.5195 31.0235Z" fill="#fff"/></g></svg></span>' +
      '<span class="ai-fail"><svg class="ai-blob-eyes" ' +
      BOX +
      ' aria-hidden="true"><ellipse cx="65" cy="76" rx="14" ry="16" fill="#867cff"/><ellipse cx="95" cy="76" rx="14" ry="16" fill="#867cff"/><rect x="53" y="73" width="24" height="5" rx="2.5" fill="#F7F7F8"/><rect x="83" y="73" width="24" height="5" rx="2.5" fill="#F7F7F8"/></svg></span>' +
      "</span></span></span>"
    );
  }

  function ease(t, out) {
    return out ? 1 - Math.pow(1 - t, 3) : t * t;
  }

  function blinkScale(now) {
    if (reduced || blink.rest) return 1;
    if (!blink.next) blink.next = now + 900;
    if (blink.phase === "wait") {
      if (now < blink.next) return 1;
      blink.phase = "close";
      blink.t0 = now;
      blink.dur = 70;
    }
    var p = Math.min(1, (now - blink.t0) / blink.dur);
    if (blink.phase === "close") {
      if (p >= 1) {
        blink.phase = "open";
        blink.t0 = now;
        blink.dur = blink.double ? 70 : 160;
        return 0.08;
      }
      return 1 + (0.08 - 1) * ease(p, false);
    }
    if (p >= 1) {
      if (blink.double) {
        blink.double = false;
        blink.phase = "close";
        blink.t0 = now;
        blink.dur = 70;
        return 1;
      }
      blink.phase = "wait";
      blink.double = Math.random() < 0.25;
      blink.next = now + 2800 + Math.random() * 2800;
      return 1;
    }
    return 0.08 + 0.92 * ease(p, true);
  }

  function collectFaces() {
    var list = [];
    mountedRoots.forEach(function (root) {
      if (!root || !root.isConnected) return;
      root.querySelectorAll(".ai-face").forEach(function (el) {
        list.push(el);
      });
      if (root.matches && root.matches(".ai-face")) list.push(root);
    });
    if (!list.length) {
      document.querySelectorAll(".ai-face").forEach(function (el) {
        list.push(el);
      });
    }
    return list;
  }

  function tick(now) {
    var faces = collectFaces();
    if (!faces.length) {
      raf = 0;
      return;
    }
    var openBlink = blinkScale(now);
    faces.forEach(function (el) {
      var state = el.dataset.state || "idle";
      var spring = springs.get(el) || { x: 0, y: 0, t: now, shut: 1 };
      var tx = 0;
      var ty = 0;
      var tracked = false;
      var canTrack = !reduced && state !== "error" && state !== "thinking" && state !== "done" && pointer.on;
      if (canTrack) {
        var rect = el.getBoundingClientRect();
        var dx = pointer.x - (rect.left + rect.width / 2);
        var dy = pointer.y - (rect.top + rect.height / 2);
        var dist = Math.hypot(dx, dy);
        var near = 112;
        if (dist < near) {
          var edge = dist <= near - 36 ? 1 : (near - dist) / 36;
          var reach = Math.min(1, dist / 72) * 4.5 * edge;
          var angle = Math.atan2(dy, dx);
          tx = Math.cos(angle) * reach;
          ty = Math.sin(angle) * reach;
          tracked = dist > 0.5;
        }
      }
      var lookReach = Math.hypot(tx, ty);
      if (lookReach > 4.5) {
        tx *= 4.5 / lookReach;
        ty *= 4.5 / lookReach;
      }
      var dt = Math.min(48, Math.max(0, now - (spring.t || now)));
      spring.t = now;
      var k = 1 - Math.exp(-dt / (state === "thinking" ? 220 : 110));
      spring.x += (tx - spring.x) * (dt ? k : 0);
      spring.y += (ty - spring.y) * (dt ? k : 0);
      springs.set(el, spring);

      var pupils = el.querySelectorAll(".ai-pupil");
      if (pupils.length && state !== "error" && state !== "done") {
        var unit = 50.0452 / 104;
        var maxLead = 6 * unit;
        var pdx = spring.x * 0.45;
        var pdy = spring.y * 0.45;
        var lead = Math.hypot(pdx, pdy);
        if (lead > maxLead) {
          pdx *= maxLead / lead;
          pdy *= maxLead / lead;
        }
        var homeX = !tracked ? 4 * unit : 0;
        var scleraTf = "translate(" + spring.x.toFixed(3) + "px, " + spring.y.toFixed(3) + "px)";
        var pupilTf =
          "translate(" + (spring.x + pdx + homeX).toFixed(3) + "px, " + (spring.y + pdy).toFixed(3) + "px)";
        if (state === "streaming") {
          scleraTf += " scale(1.05, 0.55)";
          pupilTf += " scale(1.05, 0.55)";
        }
        el.querySelectorAll(".ai-sclera").forEach(function (node) {
          node.style.transform = scleraTf;
        });
        pupils.forEach(function (node) {
          node.style.transform = pupilTf;
        });
      }

      /* scheme=2 身体自带眼睛，眨眼层默认隐藏：idle 跟指针改挪整颗 .ai-face-rig */
      var rig = el.querySelector(".ai-face-rig");
      if (rig && state === "idle" && !reduced) {
        rig.style.transform =
          "translate(" + spring.x.toFixed(3) + "px, " + spring.y.toFixed(3) + "px)";
      }

      var open = openBlink;
      if (state === "thinking") open = Math.min(open, 0.92);
      if (state === "done" || state === "error") open = 1;
      el.querySelectorAll(".ai-blink").forEach(function (layer) {
        layer.style.transform = "scaleY(" + open.toFixed(3) + ")";
      });
    });
    raf = requestAnimationFrame(tick);
  }

  function ensureLoop() {
    if (!pointer.bound) {
      pointer.bound = true;
      window.addEventListener("pointermove", function (event) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        pointer.on = true;
      });
      window.addEventListener("pointerleave", function () {
        pointer.on = false;
      });
      window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", function (e) {
        reduced = e.matches;
      });
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function restartRigAnimation(el) {
    var rig = el && el.querySelector(".ai-face-rig");
    if (!rig) return;
    rig.style.transform = "";
    rig.style.animation = "none";
    void rig.offsetWidth;
    rig.style.animation = "";
  }

  /**
   * @param {Element} el
   * @param {string} state
   * @param {{ hold?: boolean }} [opts] hold=true 时 done 不自动回到 idle（受控组件用）
   */
  function setState(el, state, opts) {
    if (!el) return;
    var s = STATES.indexOf(state) >= 0 ? state : "idle";
    var prev = el.dataset.state || "idle";
    var hold = !!(opts && opts.hold);
    // 作废此前挂上的 done→idle 监听（含 renderInto 先无 hold 再 hold 的情况）
    el.__maiFaceGen = (el.__maiFaceGen || 0) + 1;
    var gen = el.__maiFaceGen;
    el.dataset.state = s;
    if (s === "thinking") {
      blink.rest = false;
      if (blink.phase === "wait") blink.next = Infinity;
    } else if (prev === "thinking" && blink.phase === "wait") {
      blink.next = performance.now() + 1400 + Math.random() * 1800;
    }
    if (s === "thinking" || s === "streaming" || s === "done" || s === "error") {
      restartRigAnimation(el);
    } else {
      var idleRig = el.querySelector(".ai-face-rig");
      if (idleRig) idleRig.style.animation = "";
    }
    if (s === "done" && !hold) {
      var rig = el.querySelector(".ai-face-rig");
      if (rig) {
        rig.addEventListener(
          "animationend",
          function (ev) {
            if (ev.target !== rig) return;
            if (el.__maiFaceGen !== gen) return;
            if (el.dataset.state === "done") setState(el, "idle");
          },
          { once: true }
        );
      }
    }
    ensureLoop();
  }

  function mount(root, opts) {
    var host = root || document;
    if (opts && opts.state && host.matches && host.matches(".ai-face")) {
      setState(host, opts.state);
    }
    if (mountedRoots.indexOf(host) < 0) mountedRoots.push(host);
    ensureLoop();
    return host;
  }

  function renderInto(container, state, opts) {
    if (!container) return null;
    container.innerHTML = html(state || "idle", opts);
    var face = container.querySelector(".ai-face") || container;
    mount(container, opts);
    setState(face, state || "idle", opts && opts.hold ? { hold: true } : undefined);
    return face;
  }

  window.MoreAIFace = {
    states: STATES.slice(),
    html: html,
    mount: mount,
    setState: setState,
    renderInto: renderInto,
    orbSrc: null,
  };
})();
