(() => {
  const home = document.querySelector('.home');
  const stage = home.querySelector('.home-stage');
  const dock = stage.querySelector('.home-composer-mount');
  const shell = dock.querySelector('.home-composer');
  const wall = stage.querySelector('.wall');
  const panel = shell.querySelector('.home-panel');
  let overlapping = false;
  const back = stage.querySelector('.home-return');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const composer = dock.querySelector('mai-composer');
  const templates = window.KreaWall.initWall(stage);
  let canExpand = false;
  let rows = 0;

  function changeMode(mode) {
    const items = window.homeTemplatesForMode(mode);
    home.scrollTop = 0;
    progress = previousRange = 0;
    wall.parentElement.hidden = !items.length;
    ({ canExpand, rows } = templates.setItems(items));
    home.classList.toggle('short-catalogue', !canExpand);
    position();
  }

  function ease(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
  }

  let previousRange = 0;
  let progress = 0;
  function position() {
    const h = stage.clientHeight;
    const range = canExpand ? home.scrollHeight - home.clientHeight : 0;
    if (previousRange && range !== previousRange) home.scrollTop = progress * range;
    previousRange = range;
    const atEnd = range > 0 && home.scrollTop >= range - 1;
    const t = atEnd ? 1 : Math.max(0, home.scrollTop / Math.max(1, range));
    progress = t;
    const p = ease(t);
    const width = stage.clientWidth;
    // Measure the compact editor before anchoring the glass and bottom shade.
    stage.style.setProperty('--progress', p);
    const shellHeight = shell.offsetHeight;
    const inputBottom = panel.getBoundingClientRect().bottom - dock.getBoundingClientRect().top;
    const bottom = Math.max(0, h - shellHeight - 18);
    const dockHeight = dock.offsetHeight + parseFloat(getComputedStyle(dock).marginTop);
    const {start, heading, previewScale, wallStart} = homeLayout(width, h, dockHeight);
    stage.classList.toggle('over-templates', p > 0);
    home.parentElement.style.setProperty('--scene-opacity', Math.max(0, 1 - p * 1.35));
    stage.style.setProperty('--shell-height', shellHeight + 'px');
    stage.style.setProperty('--suggest-opacity', Math.max(0, 1 - p * 4));
    stage.classList.toggle('hide-suggestions', p >= .25);
    // Keep the opening ribbons anchored to the resting center.
    if (t === 0 || !stage.style.getPropertyValue('--scene-center-y')) {
      stage.style.setProperty('--scene-center-y', (start + shellHeight / 2) + 'px');
    }
    stage.style.setProperty('--heading-y', heading + 'px');
    const dockY = start + (bottom - start) * p;
    stage.style.setProperty('--dock-y', dockY + 'px');
    // Give the wall immediate upward velocity and match native scrolling
    // at the end. Scale follows the same displacement in both directions.
    const wallY = wallStart*(1-p) + range*t*(1-t)*(t-.4*(1-t));
    stage.style.setProperty('--wall-y', wallY + 'px');
    // The first card row is anchored to the wall's top edge.
    const gap = wallY - dockY - inputBottom;
    const initialGap = wallStart - start - inputBottom;
    home.dispatchEvent(new CustomEvent('composer-motion', {
      detail: {offsetY: dockY - start, visibility: ease(gap / Math.max(1, initialGap))}
    }));
    const meetsInput = gap <= 0;
    if (meetsInput !== overlapping) {
      overlapping = meetsInput;
      home.dispatchEvent(new CustomEvent('cards-over-input', {detail: overlapping}));
    }
    const topShade = Math.max(0, 1 - wallY / 112);
    stage.style.setProperty('--top-shade', topShade);
    stage.style.setProperty('--shade-height', Math.max(0, shellHeight - 6) + 'px');
    // Native page scrolling owns the gesture until the wall fills the viewport.
    let scale = previewScale + (1-previewScale) * (1-wallY/wallStart);
    if (!canExpand && rows) {
      // With scrolling disabled, keep the last row visible even on short screens.
      const {tileH, gap} = homeTileMetrics(width);
      const available = Math.max(0, h - wallStart - 8);
      scale = Math.min(scale, available / (rows * tileH + (rows - 1) * gap));
    }
    wall.style.transform = atEnd ? 'none' : `scale(${scale})`;
    stage.style.setProperty('--preview-inset', (width * (1-scale)/2) + 'px');
    stage.style.setProperty('--preview-scale', scale);
    templates?.sync(topShade);
    wall.classList.toggle('expanded', atEnd);
    back.hidden = !atEnd;
  }
  // Listen on the scroller so a gesture starting above the cards keeps
  // its target even after the wall has moved underneath the pointer.
  home.addEventListener('wheel', e => {
    if (!canExpand || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
    // Respect a scrollable editor, but allow an empty composer to pass
    // the same gesture through when it moves underneath the pointer.
    if (e.composedPath().some(node =>
      node.matches?.('textarea, [contenteditable]') &&
      node.scrollHeight > node.clientHeight && node.scrollTop + node.clientHeight < node.scrollHeight
    )) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? home.clientHeight : 1;
    const horizontal = e.shiftKey && !e.deltaX;
    const dx = (horizontal ? e.deltaY : e.deltaX) * unit;
    const dy = horizontal ? 0 : e.deltaY * unit;
    const range = canExpand ? home.scrollHeight - home.clientHeight : 0;
    if (!range) return;
    const remaining = Math.max(0, range - home.scrollTop);
    if (!wall.classList.contains('expanded')) {
      if (dy <= remaining) return;
      home.scrollTop = range;
      position();
    }
    e.preventDefault();
    // Once the incoming rows have passed, pass the rest of this gesture
    // through to the page, including the remainder of a fast trackpad fling.
    const overflow = templates.pan(dx, dy < 0 ? dy : Math.max(0,dy-remaining));
    if (overflow < 0) home.scrollTop += overflow;
  }, {passive: false});

  function goHome() {
    home.scrollTo({top: 0, behavior: reduce.matches ? 'instant' : 'smooth'});
  }
  back.addEventListener('click', goHome);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !back.hidden && !e.defaultPrevented &&
        !document.querySelector('.home-dialog:not([hidden])') &&
        !e.target.closest('textarea, input, [contenteditable]')) goHome();
  });
  home.addEventListener('scroll', position, {passive: true});
  reduce.addEventListener('change', position);
  const observer = new ResizeObserver(position);
  observer.observe(stage);
  observer.observe(dock);
  function syncMode() {
    changeMode(composer.querySelector('.home-mode.is-on')?.dataset.modeKey || composer.mode);
  }
  composer.addEventListener('mode-change', () => composer.updateComplete.then(syncMode));
  syncMode();
})();
