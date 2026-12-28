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
  apply();
  document.addEventListener('moreai-partials-ready', apply);
  document.addEventListener('DOMContentLoaded', apply, {once: true});
  system.addEventListener('change', apply);
  document.addEventListener('click', event => {
    const value = event.target.closest('[data-menu-value]')?.dataset.menuValue;
    if (!modes.includes(value)) return;
    mode = value;
    try { localStorage.setItem(key, mode); } catch {}
    apply();
  }, true);
})();
