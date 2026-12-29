(() => {
  const PREVIEW_COLUMNS = 4;
  const PREVIEW_CAPACITY = PREVIEW_COLUMNS * 2;
  const COLUMN_COUNT = PREVIEW_COLUMNS * 2;
  const ROW_COUNT = 32;

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function wrapCentered(value, period) {
    if (period <= 0) return value;
    let v = ((value % period) + period) % period;
    if (v >= period / 2) v -= period;
    return v;
  }

  function buildLayout(wallWidth, count) {
    const {tileW, tileH, gap} = homeTileMetrics(wallWidth);
    const step = tileW + gap;
    const pitch = tileH + gap;
    const previewWidth = PREVIEW_COLUMNS * step - gap;
    const positions = [];

    // A partial catalogue has no off-screen rows or repeated cards.
    if (count < PREVIEW_CAPACITY) {
      for (let i = 0; i < count; i++) {
        positions.push({
          itemIndex: i, stagger: 0,
          x: -previewWidth / 2 + (i % PREVIEW_COLUMNS) * step,
          y: Math.floor(i / PREVIEW_COLUMNS) * pitch - tileH / 2,
        });
      }
      return { positions, tileW, tileH, previewWidth, step, pitch, periodX: 0, periodY: 0 };
    }

    // Stagger whole rows by half a column. Every slot keeps the same 16:9 size.
    for (let row = 0; row < ROW_COUNT; row++) {
      const r = row - ROW_COUNT / 2;
      const left = -previewWidth / 2;
      for (let col = 0; col < COLUMN_COUNT; col++) {
        positions.push({
          // Start the catalogue at the resting top row.
          itemIndex: ((r + ROW_COUNT) % ROW_COUNT) * PREVIEW_COLUMNS + col,
          stagger: (row % 2) * step / 2,
          x: left + col * step,
          y: r * pitch - tileH / 2,
        });
      }
    }
    return { positions, tileW, tileH, previewWidth, step, pitch,
      periodX: COLUMN_COUNT * step, periodY: ROW_COUNT * pitch };
  }

  function createTile(item, layout) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.setAttribute("aria-label", `${item.eyebrow} ${item.title}`);
    if (item.id) btn.dataset.templateId = item.id;
    btn._layout = layout;

    btn.innerHTML = `
      <span class="card">
        <span class="face">
          <img alt="" loading="lazy" decoding="async" />
          <span class="caption">
            <span class="title"></span>
          </span>
        </span>
        <span class="rim" aria-hidden="true"></span>
      </span>
    `;

    btn.querySelector("img").src = item.cover;
    btn.querySelector(".title").textContent = item.title;
    return btn;
  }

  function initWall(root) {
    const wall = root.querySelector(".wall");
    const lens = root.querySelector(".lens");
    let layout;
    let count = 0;
    let tiles = [];

    // Keep row zero at the top throughout the entrance. Wrap outside the viewport.
    let wrapCenter, wallHeight;
    function alignRow() {
      wallHeight = wall.clientHeight;
      wrapCenter = (wallHeight - layout.tileH) / 2;
      const gutter = (wall.clientWidth - layout.previewWidth) / 2;
      wall.parentElement.style.setProperty("--template-gutter", gutter + "px");
      wall.style.setProperty("--row-height", layout.tileH + "px");
    }
    let camX = 0;
    let camY = 0;
    let panWeight = 0;
    let upwardRows = 0;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let vx = 0;
    let vy = 0;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let raf = 0;

    // Snap the whole view back to complete rows and columns as it recedes.
    function previewOffset() {
      const {step,pitch} = layout;
      return {x:Math.round(camX/step)*step, y:Math.round(camY/pitch)*pitch};
    }

    const placeTiles = () => {
      wall.dispatchEvent(new Event("wall-pan"));
      const { periodX, periodY, tileW, tileH, previewWidth } = layout;
      const edge = previewWidth / 2;
      const snap = previewOffset();
      const offsetX = snap.x + (camX - snap.x) * panWeight;
      const offsetY = snap.y + (camY - snap.y) * panWeight;
      for (const tile of tiles) {
        const { x: bx, y: by, stagger } = tile._layout;
        const x = wrapCentered(bx + offsetX - stagger*panWeight + tileW / 2, periodX) - tileW / 2;
        const y = wrapCentered(by + offsetY - wrapCenter, periodY) + wrapCenter;
        // Each incoming card grows into the exposed part of its slot. Keep
        // the outer gutter fixed and the gap to its neighbour constant.
        const left = Math.max(-edge, x), top = Math.max(-tileH / 2, y);
        const spanX = Math.min(edge, x + tileW) - left;
        const spanY = Math.min(wallHeight - tileH / 2, y + tileH) - top;
        const hidden = spanX < 1 || spanY < 1;
        if (tile.hidden !== hidden) {
          tile.hidden = hidden;
          if (!hidden) tile.querySelector('img').loading = 'eager';
        }
        if (hidden) continue;
        let width = Math.min(spanX, spanY * 2.35);
        let height = Math.min(spanY, spanX);
        let px = left + (spanX - width) / 2;
        let clip = "";
        if (panWeight > 0 && panWeight < 1 && y <= -tileH / 2 + .01) {
          // Slide the outgoing edge card behind the gutter at its original
          // size. The other edge fills the newly available fourth slot.
          const shift = offsetX - camX;
          const exitsLeft = shift < 0 && x < -edge;
          const exitsRight = shift > 0 && x + tileW > edge;
          if (exitsLeft || exitsRight) {
            const startSpan = spanX + Math.abs(shift);
            const startHeight = Math.min(tileH, spanY + camY - offsetY);
            width = Math.min(startSpan, startHeight * 2.35);
            height = Math.min(startHeight, startSpan);
            px = (exitsLeft ? -edge : edge - startSpan) + (startSpan - width) / 2 + shift;
            clip = 'inset(0px ' + Math.max(0, px + width - edge) + 'px 0px ' + Math.max(0, -edge - px) + 'px)';
          }
        }
        tile.style.clipPath = clip;
        const py = top + (spanY - height) / 2;
        tile.style.width = width.toFixed(2) + "px";
        tile.style.height = height.toFixed(2) + "px";
        // An absolute radius stays circular while an edge tile grows.
        tile.style.setProperty("--tile-radius", (Math.min(width, height) * .12).toFixed(2) + "px");
        tile.classList.toggle("partial", width < tileW - 1 || height < tileH - 1);
        tile.style.transform = `translate3d(${px.toFixed(2)}px, ${py.toFixed(2)}px, 0)`;
      }
    };

    const stopInertia = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const inertia = () => {
      vx *= 0.92;
      vy *= 0.92;
      if (Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05) {
        raf = 0;
        return;
      }
      camX += vx;
      camY += vy;
      placeTiles();
      raf = requestAnimationFrame(inertia);
    };

    const onPointerDown = (e) => {
      if (!wall.classList.contains("expanded") || !e.isPrimary) return;
      upwardRows = 0;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      stopInertia();
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = performance.now();
      vx = 0;
      vy = 0;
      wall.classList.add("dragging");
      // Capture on the tile so a click still selects it when the wall is expanded.
      const captureTarget = e.target.closest(".tile") || wall;
      captureTarget.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dt = Math.max(now - lastT, 8);
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.hypot(dx, dy) > 2) moved = true;
      camX += dx;
      camY += dy;
      vx = clamp((dx / dt) * 16, -48, 48);
      vy = clamp((dy / dt) * 16, -48, 48);
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = now;
      placeTiles();
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      wall.classList.remove("dragging");
      if (e.type === "pointercancel") vx = vy = 0;
      if (!reduce.matches && moved && (Math.abs(vx) > 0.4 || Math.abs(vy) > 0.4)) {
        raf = requestAnimationFrame(inertia);
      } else {
        vx = 0;
        vy = 0;
      }
    };

    wall.addEventListener("pointerdown", onPointerDown);
    wall.addEventListener("pointermove", onPointerMove);
    wall.addEventListener("pointerup", onPointerUp);
    wall.addEventListener("pointercancel", onPointerUp);
    wall.addEventListener("lostpointercapture", () => {
      dragging = false;
      wall.classList.remove("dragging");
    });

    wall.addEventListener(
      "click",
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
        }
      },
      true
    );

    function pan(dx, dy) {
      if (count < PREVIEW_CAPACITY) return dy;
      stopInertia();
      if (dy > 0) upwardRows = 0;
      const consumed = Math.max(dy, -(3 - upwardRows) * layout.pitch);
      if (consumed < 0) upwardRows = Math.min(3, upwardRows - consumed / layout.pitch);
      camX -= dx;
      camY -= consumed;
      placeTiles();
      return dy - consumed;
    }

    function setItems(items) {
      stopInertia();
      dragging = moved = false;
      vx = vy = camX = camY = upwardRows = panWeight = 0;
      wall.classList.remove("dragging", "expanded");
      count = items.length;
      layout = buildLayout(wall.clientWidth || 1092, count);
      tiles = layout.positions.map(pos => createTile(items[pos.itemIndex % count], pos));
      lens.replaceChildren(...tiles);
      wall.style.setProperty("--w", layout.tileW + "px");
      alignRow();
      wall.dispatchEvent(new Event("wall-items"));
      placeTiles();
      const rows = Math.ceil(count / PREVIEW_COLUMNS);
      return { canExpand: count >= PREVIEW_CAPACITY, rows };
    }

    const relayout = () => {
      const previous = layout;
      layout = buildLayout(wall.clientWidth || layout.tileW / 0.234, count);
      camX *= layout.step / previous.step;
      camY *= layout.pitch / previous.pitch;
      alignRow();
      tiles.forEach((tile, index) => {
        const pos = layout.positions[index];
        if (!pos) return;
        tile._layout = pos;
      });
      wall.style.setProperty("--w", `${layout.tileW}px`);
      placeTiles();
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(relayout);
      observer.observe(wall);
    }

    function sync(topShade) {
      // Align the visible top row while the top edge is still shaded.
      // No partial row should remain under the revealed section heading.
      const weight = topShade * topShade * (3 - 2 * topShade);
      if (weight === panWeight) return;
      panWeight = weight;
      if (weight < 1) {
        upwardRows = 0;
        stopInertia();
        dragging = moved = false;
        wall.classList.remove("dragging");
        vx = vy = 0;
      }
      if (weight === 0) {
        const snap = previewOffset();
        camX = wrapCentered(snap.x, layout.periodX);
        camY = wrapCentered(snap.y, layout.periodY);
      }
      placeTiles();
    }
    return { setItems, sync, pan };
  }

  window.KreaWall = { initWall };
})();
