(() => {
  const key = 'moreai.assistant.appearance';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const modes = ['浅色模式', '深色模式', '跟随系统'];
  let mode = modes[0];
  try {
    const saved = localStorage.getItem(key);
    if (modes.includes(saved)) mode = saved;
  } catch {}

  function apply() {
    const dark = mode === modes[1] || (mode === modes[2] && system.matches);
    document.documentElement.classList.toggle('dark', dark);
    const row = document.querySelector('[data-menu-value="深色模式"]')?.closest('[data-user-submenu]');
    if (!row) return;
    row.querySelector('[data-menu-label]').textContent = mode;
    const check = row.querySelector('[data-menu-value] svg');
    for (const button of row.querySelectorAll('[data-menu-value]')) {
      const selected = button.dataset.menuValue === mode;
      button.classList.toggle('is-on', selected);
      if (selected && check) button.append(check);
    }
  }
  // Keep the homepage glass preference independent of the selected theme.
  const glassKey = 'moreai.assistant.glassTint';
  function mountGlassControl() {
    const stage = document.querySelector('.home-stage');
    const menu = document.querySelector('[data-menu-value="深色模式"]')
      ?.closest('[data-user-submenu]')?.querySelector('.user-menu-sub');
    if (!stage || !menu || menu.querySelector('.glass-control')) return;
    const control = document.createElement('label');
    control.className = 'glass-control';
    control.innerHTML = '<span>液态玻璃</span><input type="range" min="0" max="100" value="20" aria-label="液态玻璃着色程度"><span aria-hidden="true">清透</span><span aria-hidden="true">染色</span>';
    const slider = control.querySelector('input');
    try {
      const saved = localStorage.getItem(glassKey);
      if (saved !== null && /^([0-9]{1,2}|100)$/.test(saved)) slider.value = saved;
    } catch {}
    function syncGlass() {
      stage.style.setProperty('--glass-level', slider.valueAsNumber / 100);
      slider.setAttribute('aria-valuetext', '染色程度 ' + slider.value + '%');
    }
    slider.addEventListener('input', syncGlass);
    slider.addEventListener('change', () => {
      try { localStorage.setItem(glassKey, slider.value); } catch {}
    });
    menu.append(control);
    syncGlass();
  }
  document.addEventListener('moreai-partials-ready', mountGlassControl);
  apply();
  document.addEventListener('moreai-partials-ready', apply);
  system.addEventListener('change', apply);
  document.addEventListener('click', event => {
    const value = event.target.closest('[data-menu-value]')?.dataset.menuValue;
    if (!modes.includes(value)) return;
    mode = value;
    try { localStorage.setItem(key, mode); } catch {}
    apply();
  }, true);
})();
