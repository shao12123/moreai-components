/* MoreAI thinking: fold head + thumbs expand (≥2 rows) + progress aurora.
 * Thumbs motion / aurora 对齐 chatdemo/Thinking场景.html */
(function (global) {
  var THUMB_PX = 86;
  var THUMBS_MOTION_MS = 500;
  var THUMBS_MOTION_PAD_MS = 40;
  var THUMBS_FADE_MS = 120;
  var reduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function bindToggle(root) {
    var btn = root.querySelector("[data-think-toggle]");
    if (!btn || btn.__moreaiThinkBound) return;
    btn.__moreaiThinkBound = true;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = root.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function isThumbVisible(el) {
    return getComputedStyle(el).display !== "none";
  }

  function countThumbRows(wrap) {
    var thumbs = wrap.querySelectorAll(".think-thumb");
    var tops = [];
    for (var i = 0; i < thumbs.length; i++) {
      if (!isThumbVisible(thumbs[i])) continue;
      var top = Math.round(thumbs[i].offsetTop);
      if (tops.indexOf(top) === -1) tops.push(top);
    }
    return tops.length;
  }

  function thumbToggleLabel(collapsed, el) {
    var api = globalThis.__MAI_I18N__;
    var key = collapsed ? "thinking.expand" : "thinking.collapse";
    var fallback = collapsed ? "展开" : "收起";
    if (!api || typeof api.t !== "function") return fallback;
    var host = el && el.closest ? el.closest("[locale]") : null;
    var override = host && host.getAttribute("locale");
    var text = override ? api.t(key, null, override) : api.t(key);
    return text && text !== key ? text : fallback;
  }

  function syncThumbsToggle(wrap) {
    if (!wrap) return;
    /* 动画进行中只记一笔，等 transitionend / 兜底结束再对齐；
       否则这里 remove 掉 is-animating 会打断折叠过渡。 */
    if (wrap.classList.contains("is-animating")) {
      wrap.__thumbsSyncPending = true;
      return;
    }
    var btn = wrap.querySelector("[data-thumbs-toggle]");
    if (!btn) return;
    var wasCollapsed = wrap.classList.contains("is-collapsed");
    wrap.classList.remove("is-collapsed", "is-animating");
    var rows = countThumbRows(wrap);
    if (wasCollapsed) wrap.classList.add("is-collapsed");
    var show = rows >= 2;
    btn.hidden = !show;
    btn.setAttribute("aria-hidden", show ? "false" : "true");
    if (!show) wrap.classList.remove("is-collapsed");
    /* 重渲染后按现有收起态回填 aria / 文案，不把已收起重置成展开 */
    var collapsed = wrap.classList.contains("is-collapsed");
    btn.setAttribute("aria-expanded", collapsed ? "false" : "true");
    var label = btn.querySelector(".think-thumbs-toggle-label");
    if (label) label.textContent = collapsed ? thumbToggleLabel(true, wrap) : thumbToggleLabel(false, wrap);
    var more = wrap.querySelector(".think-thumbs-more");
    if (more) more.setAttribute("aria-hidden", collapsed ? "true" : "false");
  }

  /* 配对键：优先用组件给的 data-thumb-key（图片身份 / 进度格槽位 / 失败格），
     缺省退回「wrap 内 DOM 顺序下标」。重名时按出现次序加后缀，
     绝不互相覆盖——覆盖会把所有格子错配到同一个位置，开合时冒出别张图。 */
  function collectThumbs(wrap) {
    var list = [];
    var seen = {};
    wrap.querySelectorAll(".think-thumb").forEach(function (el) {
      var base = el.dataset.thumbKey || "#" + list.length;
      var n = (seen[base] = (seen[base] || 0) + 1);
      list.push({ el: el, key: n > 1 ? base + "~" + n : base });
    });
    return list;
  }

  function thumbKeyList(wrap) {
    return collectThumbs(wrap)
      .map(function (item) {
        return item.key;
      })
      .join("\0");
  }

  function bumpStyleGen(el) {
    var gen = (el.__thumbStyleGen || 0) + 1;
    el.__thumbStyleGen = gen;
    return gen;
  }

  /* 只清自己这一代的样式。新动画会把代数加一，旧定时器到点对不上就退出，
     不能把后一轮的 transform / transition 清掉。 */
  function clearStylesLater(el, gen, ms) {
    setTimeout(function () {
      if (el.__thumbStyleGen !== gen) return;
      el.style.transition = "";
      el.style.transform = "";
      el.style.opacity = "";
      el.classList.remove("is-fading");
    }, ms);
  }

  function layoutMotionActive(wrap) {
    return !!wrap.__thumbLayoutTimer || wrap.classList.contains("is-animating");
  }

  function flushThumbsFade(wrap) {
    wrap.querySelectorAll(".think-thumb.is-fading").forEach(function (el) {
      el.style.transition = "none";
      el.style.opacity = "";
      el.classList.remove("is-fading");
    });
    void wrap.offsetWidth;
  }

  function captureThumbsRects(wrap) {
    flushThumbsFade(wrap);
    var map = {};
    collectThumbs(wrap).forEach(function (item) {
      if (!isThumbVisible(item.el)) return;
      var r = item.el.getBoundingClientRect();
      if (r.width < 1 && r.height < 1) return;
      map[item.key] = { left: r.left, top: r.top };
    });
    return map;
  }

  function spawnThumbGhost(el, first) {
    var ghost = document.createElement("i");
    ghost.className = "think-thumb-ghost";
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.left = first.left + "px";
    ghost.style.top = first.top + "px";
    var img = el.querySelector("img");
    if (img) {
      var src = img.currentSrc || img.getAttribute("src") || "";
      if (src) ghost.innerHTML = '<img src="' + src + '" alt="">';
    } else if (el.classList.contains("is-failed")) {
      ghost.classList.add("is-failed-ghost");
    } else {
      ghost.classList.add("is-progress-ghost");
    }
    document.body.appendChild(ghost);
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        ghost.classList.add("is-out");
      });
    });
    setTimeout(function () {
      ghost.remove();
    }, THUMBS_FADE_MS + 40);
  }

  /* 展开收口：进度从首行末格挪到全部图末尾，其余格子滑过去，不要先空一格再跳。 */
  function playThumbsSlide(wrap, firstMap) {
    if (reduced || !firstMap) return;
    collectThumbs(wrap).forEach(function (item) {
      var el = item.el;
      if (!isThumbVisible(el)) return;
      var first = firstMap[item.key];
      if (!first && item.key === "progress-expanded") first = firstMap["progress-collapsed"];
      if (!first) return;
      var last = el.getBoundingClientRect();
      if (last.width < 1 || last.height < 1) return;
      var dx = first.left - last.left;
      var dy = first.top - last.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      var slideGen = bumpStyleGen(el);
      el.style.transition = "none";
      el.style.transform = "translate(" + dx + "px," + dy + "px)";
      void el.offsetWidth;
      el.style.transition = "transform " + THUMBS_MOTION_MS + "ms cubic-bezier(.22,.68,.32,1)";
      el.style.transform = "";
      clearStylesLater(el, slideGen, THUMBS_MOTION_MS + THUMBS_MOTION_PAD_MS);
    });
  }

  function playThumbsFade(wrap, firstMap) {
    if (reduced || !firstMap) return;
    collectThumbs(wrap).forEach(function (item) {
      var el = item.el;
      if (!isThumbVisible(el)) return;
      var first = firstMap[item.key];
      if (!first) return;
      var last = el.getBoundingClientRect();
      if (last.width < 1 && last.height < 1) return;
      var dx = first.left - last.left;
      var dy = first.top - last.top;
      if (Math.abs(dy) < 20 && Math.hypot(dx, dy) < THUMB_PX * 0.45) return;
      spawnThumbGhost(el, first);
      var fadeGen = bumpStyleGen(el);
      el.classList.add("is-fading");
      el.style.transition = "none";
      el.style.opacity = "0";
      void el.offsetWidth;
      el.style.transition = "opacity " + THUMBS_FADE_MS + "ms ease";
      el.style.opacity = "1";
      clearStylesLater(el, fadeGen, THUMBS_FADE_MS + THUMBS_MOTION_PAD_MS);
    });
  }

  /* —— 插删缩略图：新图淡入、老图按身份滑位。
     用相对 wrap 的坐标，父级重排把整块一起挪动时不会误触发。 —— */
  function thumbsRelRects(wrap) {
    var base = wrap.getBoundingClientRect();
    var map = {};
    collectThumbs(wrap).forEach(function (item) {
      if (!isThumbVisible(item.el)) return;
      var r = item.el.getBoundingClientRect();
      if (r.width < 1 && r.height < 1) return;
      map[item.key] = { left: r.left - base.left, top: r.top - base.top };
    });
    return map;
  }

  function playThumbsLayoutChange(wrap) {
    if (reduced) {
      wrap.__thumbRelRects = thumbsRelRects(wrap);
      wrap.__thumbKeyList = thumbKeyList(wrap);
      return;
    }
    /* 开合或上一轮滑位还没结束：不要采样动画中的位置当新基准，也不要重启动画。 */
    if (layoutMotionActive(wrap)) return;
    var nextKeys = thumbKeyList(wrap);
    var next = thumbsRelRects(wrap);
    var prev = wrap.__thumbRelRects;
    var prevKeys = wrap.__thumbKeyList;
    wrap.__thumbRelRects = next;
    wrap.__thumbKeyList = nextKeys;
    /* 集合没变（秒表 / 文案重渲染）只刷新基准，不滑位。 */
    if (!prev || prevKeys === nextKeys) return;

    var layoutGen = (wrap.__thumbLayoutGen || 0) + 1;
    wrap.__thumbLayoutGen = layoutGen;
    var moved = false;
    collectThumbs(wrap).forEach(function (item) {
      var el = item.el;
      if (!isThumbVisible(el)) return;
      var last = next[item.key];
      if (!last) return;
      var first = prev[item.key];
      if (!first) {
        var fadeGen = bumpStyleGen(el);
        el.style.transition = "none";
        el.style.opacity = "0";
        void el.offsetWidth;
        el.style.transition = "opacity " + THUMBS_FADE_MS + "ms ease";
        el.style.opacity = "1";
        clearStylesLater(el, fadeGen, THUMBS_FADE_MS + THUMBS_MOTION_PAD_MS);
        moved = true;
        return;
      }
      var dx = first.left - last.left;
      var dy = first.top - last.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      var slideGen = bumpStyleGen(el);
      el.style.transition = "none";
      el.style.transform = "translate(" + dx + "px," + dy + "px)";
      void el.offsetWidth;
      el.style.transition = "transform " + THUMBS_MOTION_MS + "ms cubic-bezier(.22,.68,.32,1)";
      el.style.transform = "";
      clearStylesLater(el, slideGen, THUMBS_MOTION_MS + THUMBS_MOTION_PAD_MS);
      moved = true;
    });
    if (!moved) return;
    var timer = setTimeout(function () {
      if (wrap.__thumbLayoutGen !== layoutGen) return;
      wrap.__thumbLayoutTimer = 0;
      if (!wrap.isConnected) return;
      var pending = wrap.__thumbTogglePending;
      wrap.__thumbTogglePending = null;
      /* 滑位自然结束后再开合，避免中途改 transform 把这一轮掐掉。 */
      if (pending && pending.isConnected && !wrap.classList.contains("is-animating")) {
        toggleThumbsExpand(pending);
        return;
      }
      if (!wrap.classList.contains("is-animating")) {
        wrap.__thumbRelRects = thumbsRelRects(wrap);
        wrap.__thumbKeyList = thumbKeyList(wrap);
      }
    }, THUMBS_MOTION_MS + THUMBS_MOTION_PAD_MS);
    wrap.__thumbLayoutTimer = timer;
  }

  function endThumbsAnim(wrap) {
    wrap.classList.remove("is-animating", "is-expanding");
    if (wrap.__thumbsSyncPending) {
      wrap.__thumbsSyncPending = false;
      syncThumbsToggle(wrap);
    }
    /* 稳态记一次位置，供之后的插删滑位比对 */
    wrap.__thumbRelRects = thumbsRelRects(wrap);
    wrap.__thumbKeyList = thumbKeyList(wrap);
  }

  function armHeightEnd(more, onDone) {
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      if (more) more.removeEventListener("transitionend", onEnd);
      onDone();
    }
    function onEnd(event) {
      if (event.target !== more || event.propertyName !== "grid-template-rows") return;
      finish();
    }
    if (more && !reduced) {
      more.addEventListener("transitionend", onEnd);
      setTimeout(finish, THUMBS_MOTION_MS + THUMBS_MOTION_PAD_MS);
    } else {
      finish();
    }
  }

  function toggleThumbsExpand(btn) {
    var wrap = btn.closest("[data-thumbs-wrap]");
    if (!wrap || wrap.classList.contains("is-animating")) return;
    /* 插删滑位还在播：先记住这次点击，等它自然结束再开合。 */
    if (wrap.__thumbLayoutTimer) {
      wrap.__thumbTogglePending = btn;
      return;
    }
    var willExpand = wrap.classList.contains("is-collapsed");
    var more = wrap.querySelector(".think-thumbs-more");
    btn.setAttribute("aria-expanded", willExpand ? "true" : "false");
    var label = btn.querySelector(".think-thumbs-toggle-label");
    if (label) label.textContent = willExpand ? thumbToggleLabel(false, wrap) : thumbToggleLabel(true, wrap);
    if (more) more.setAttribute("aria-hidden", willExpand ? "false" : "true");
    /* 开合期间的位置由 playThumbsFade 负责；清掉插删用的基线，免得结束那一下再滑一次 */
    wrap.__thumbRelRects = null;

    if (reduced) {
      wrap.classList.add("is-animating");
      if (willExpand) wrap.classList.add("is-expanding");
      wrap.classList.toggle("is-collapsed", !willExpand);
      endThumbsAnim(wrap);
      mountThinkAurora();
      return;
    }

    if (willExpand) {
      wrap.classList.add("is-animating", "is-expanding");
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          var beforeHeight = captureThumbsRects(wrap);
          wrap.classList.remove("is-collapsed");
          playThumbsFade(wrap, beforeHeight);
          armHeightEnd(more, function () {
            var beforeMerge = captureThumbsRects(wrap);
            endThumbsAnim(wrap);
            playThumbsSlide(wrap, beforeMerge);
          });
          mountThinkAurora();
        });
      });
      return;
    }

    var beforeCollapse = captureThumbsRects(wrap);
    wrap.classList.add("is-animating");
    void wrap.offsetWidth;
    wrap.classList.add("is-collapsed");
    playThumbsFade(wrap, beforeCollapse);
    armHeightEnd(more, function () {
      endThumbsAnim(wrap);
    });
    mountThinkAurora();
  }

  function bindThumbs(btn) {
    if (!btn || btn.__moreaiThumbsBound) return;
    btn.__moreaiThumbsBound = true;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      toggleThumbsExpand(btn);
    });
  }

  /* —— Progress aurora (MIT Lucian #319 · MoreAI palette) —— */
  var AURORA_ORBIT_R = Math.sqrt(0.5 / Math.PI);
  var AURORA_ORBIT_T = 10;
  var auroraState = {
    targets: [],
    probe: null,
    bg: [243, 247, 255],
    col: [
      [10, 89, 247],
      [74, 133, 255],
      [123, 142, 245],
      [155, 122, 232],
      [132, 112, 224],
    ],
    peak: 0.4,
    blobs: [0, 1, 2, 3, 4].map(function (i) {
      return {
        bx: 0.2 + ((i * 0.37) % 0.7),
        by: 0.25 + ((i * 0.53) % 0.6),
        r: 0.38 + (i % 3) * 0.08,
        ph: i * 1.7,
        sp: 0.18 + i * 0.03,
      };
    }),
    follow: {
      x: 0.5 + AURORA_ORBIT_R * Math.cos(Math.PI / 4),
      y: 0.5 - AURORA_ORBIT_R * Math.sin(Math.PI / 4),
    },
    t: 0,
    last: 0,
    raf: 0,
    vis: true,
    grain: "",
    reduced: reduced,
    themeBound: false,
    io: null,
  };

  function auroraOrbitAt(t) {
    var th = Math.PI / 4 + (t / AURORA_ORBIT_T) * Math.PI * 2;
    return {
      x: 0.5 + AURORA_ORBIT_R * Math.cos(th),
      y: 0.5 - AURORA_ORBIT_R * Math.sin(th),
    };
  }

  function auroraParseColor(raw, fallback) {
    var value = String(raw || "").trim();
    if (!value) return fallback;
    var hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (hex) {
      var h = hex[1];
      if (h.length === 3) h = h.split("").map(function (ch) { return ch + ch; }).join("");
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    var rgb = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
    return rgb ? [+rgb[1], +rgb[2], +rgb[3]] : fallback;
  }

  function auroraReadVar(root, name, fallback) {
    var direct = auroraParseColor(getComputedStyle(root).getPropertyValue(name), null);
    if (direct) return direct;
    var probe = auroraState.probe;
    if (!probe) return fallback;
    if (probe.parentElement !== root) root.appendChild(probe);
    probe.style.color = "";
    probe.style.color = "var(" + name + ")";
    return auroraParseColor(getComputedStyle(probe).color, fallback);
  }

  function auroraLoadPalette(target) {
    var root = target.root;
    target.bg = auroraReadVar(root, "--aurora-bg", [243, 247, 255]);
    target.col = ["--aurora-c1", "--aurora-c2", "--aurora-c3", "--aurora-c4", "--aurora-c5"].map(function (name, i) {
      return auroraReadVar(root, name, (target.col && target.col[i]) || [10, 89, 247]);
    });
    var peakRaw = getComputedStyle(root).getPropertyValue("--aurora-peak").trim();
    var peak = Number(peakRaw);
    var dark =
      document.documentElement.classList.contains("theme-dark") ||
      document.documentElement.classList.contains("dark");
    target.peak = Number.isFinite(peak) ? peak : dark ? 0.85 : 0.4;
  }

  function auroraEnsureGrain() {
    if (auroraState.grain) return auroraState.grain;
    var n = document.createElement("canvas");
    n.width = n.height = 96;
    var c = n.getContext("2d");
    if (!c) return "";
    var d = c.createImageData(96, 96);
    for (var i = 0; i < d.data.length; i += 4) {
      var v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
    auroraState.grain = n.toDataURL();
    return auroraState.grain;
  }

  function auroraDraw(target) {
    var cx = target.cx;
    if (!cx) return;
    var S = 72;
    var bg = target.bg;
    var col = target.col;
    var blobs = auroraState.blobs;
    var follow = auroraState.follow;
    var t = auroraState.t;
    var peak = target.peak;
    var ptr = auroraOrbitAt(t);
    var dark =
      document.documentElement.classList.contains("theme-dark") ||
      document.documentElement.classList.contains("dark");
    cx.globalCompositeOperation = "source-over";
    cx.fillStyle = "rgb(" + bg.map(Math.round).join(",") + ")";
    cx.fillRect(0, 0, S, S);
    cx.globalCompositeOperation = dark ? "lighter" : "source-over";
    blobs.forEach(function (b, i) {
      var x = b.bx + Math.sin(t * b.sp + b.ph) * 0.18;
      var y = b.by + Math.cos(t * b.sp * 0.8 + b.ph * 1.3) * 0.16;
      x += (ptr.x - x) * 0.18;
      y += (ptr.y - y) * 0.18;
      if (i === 0) {
        x = follow.x;
        y = follow.y;
      }
      var c = col[i] || col[0];
      var g = cx.createRadialGradient(x * S, y * S, 0, x * S, y * S, b.r * S);
      g.addColorStop(0, "rgba(" + c.map(Math.round).join(",") + "," + peak + ")");
      g.addColorStop(1, "rgba(" + c.map(Math.round).join(",") + ",0)");
      cx.fillStyle = g;
      cx.fillRect(0, 0, S, S);
    });
  }

  function auroraFrame(now) {
    auroraState.raf = 0;
    if (!auroraState.targets.length || !auroraState.vis) return;
    var dt = Math.min(0.05, Math.max(0, (now - auroraState.last) / 1000));
    auroraState.last = now;
    auroraState.t += dt;
    var aim = auroraOrbitAt(auroraState.t);
    var k = 1 - Math.pow(0.15, dt);
    auroraState.follow.x += (aim.x - auroraState.follow.x) * k;
    auroraState.follow.y += (aim.y - auroraState.follow.y) * k;
    auroraState.targets.forEach(function (target) {
      if (!target.root.isConnected || getComputedStyle(target.root).display === "none") return;
      auroraDraw(target);
    });
    auroraState.raf = requestAnimationFrame(auroraFrame);
  }

  function auroraRun() {
    if (auroraState.reduced) {
      auroraState.targets.forEach(auroraDraw);
      return;
    }
    if (!auroraState.raf && auroraState.vis && auroraState.targets.length) {
      auroraState.last = performance.now();
      auroraState.raf = requestAnimationFrame(auroraFrame);
    }
  }

  function mountThinkAurora() {
    var candidates = document.querySelectorAll(".think-thumb.is-progress[data-aurora]");
    var targets = [];
    if (!auroraState.probe) {
      var probe = document.createElement("div");
      probe.style.cssText =
        "position:absolute;left:-9999px;top:0;width:1px;height:1px;pointer-events:none;";
      auroraState.probe = probe;
    }
    var grain = auroraEnsureGrain();
    for (var i = 0; i < candidates.length; i++) {
      var root = candidates[i];
      if (getComputedStyle(root).display === "none") continue;
      var cv = root.querySelector("canvas");
      var gr = root.querySelector(".think-aurora-gr");
      var cx = cv && cv.getContext("2d");
      if (!cx || !gr) continue;
      var target = { root: root, cx: cx };
      if (auroraState.probe.parentElement !== root) root.appendChild(auroraState.probe);
      gr.style.backgroundImage = "url(" + grain + ")";
      auroraLoadPalette(target);
      targets.push(target);
    }
    auroraState.targets = targets;
    if (!targets.length) {
      if (auroraState.raf) {
        cancelAnimationFrame(auroraState.raf);
        auroraState.raf = 0;
      }
      return;
    }
    auroraState.vis = true;
    if (!auroraState.themeBound) {
      auroraState.themeBound = true;
      var mo = new MutationObserver(function () {
        auroraState.targets.forEach(function (target) {
          if (!target.root.isConnected) return;
          if (auroraState.probe.parentElement !== target.root) target.root.appendChild(auroraState.probe);
          auroraLoadPalette(target);
          auroraDraw(target);
        });
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    }
    if ("IntersectionObserver" in window) {
      if (auroraState.io) auroraState.io.disconnect();
      auroraState.io = new IntersectionObserver(function (entries) {
        auroraState.vis = entries.some(function (entry) {
          return entry.isIntersecting;
        });
        auroraRun();
      });
      targets.forEach(function (target) {
        auroraState.io.observe(target.root);
      });
    }
    targets.forEach(auroraDraw);
    auroraRun();
  }

  function mount(root) {
    if (!root) return null;
    bindToggle(root);
    root.querySelectorAll("[data-thumbs-toggle]").forEach(bindThumbs);
    root.querySelectorAll("[data-thumbs-wrap]").forEach(function (wrap) {
      syncThumbsToggle(wrap);
      /* 组件每次重渲染都会走 mount。集合没变、或上一轮还在播时，这里直接返回。 */
      playThumbsLayoutChange(wrap);
    });
    mountThinkAurora();
    return root;
  }

  function mountAll(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll("[data-think]").forEach(mount);
    mountThinkAurora();
  }

  function syncAllThumbs(scope) {
    var root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll("[data-thumbs-wrap]").forEach(function (wrap) {
      syncThumbsToggle(wrap);
      /* 窗口尺寸变化只重算，不滑位 */
      wrap.__thumbRelRects = thumbsRelRects(wrap);
    });
    mountThinkAurora();
  }

  var resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      syncAllThumbs(document);
    }, 120);
  }

  document.addEventListener("mai-locale", function () {
    document.querySelectorAll("[data-thumbs-wrap]").forEach(syncThumbsToggle);
  });

  global.MoreAIThinking = {
    mount: mount,
    mountAll: mountAll,
    syncThumbsToggle: syncThumbsToggle,
    syncAllThumbs: syncAllThumbs,
    mountThinkAurora: mountThinkAurora,
    /* 供 mai-thinking 把新图排队间隔对齐滑位时长，避免两处各写一个魔法数。 */
    thumbsMotionMs: THUMBS_MOTION_MS,
    thumbsMotionPadMs: THUMBS_MOTION_PAD_MS,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mountAll(document);
      window.addEventListener("resize", onResize);
    });
  } else {
    mountAll(document);
    window.addEventListener("resize", onResize);
  }
})(typeof window !== "undefined" ? window : this);
