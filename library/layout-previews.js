(async () => {
  const root = new URL('../', location.href);
  const appLocales = new WeakMap();
  const frames = [...document.querySelectorAll('[data-layout-preview]')];
  const copy = (zh, en) => MoreAI.getLocale() === 'en-US' ? en : zh;
  function syncFrame(frame) {
    const doc = frame.contentDocument, win = frame.contentWindow;
    if (!doc || !win?.MoreAI) return;
    win.MoreAI.setLocale(MoreAI.getLocale());
    appLocales.get(frame)?.();
    doc.documentElement.classList.toggle('dark', document.documentElement.classList.contains('dark') || document.documentElement.classList.contains('theme-dark'));
    doc.querySelectorAll('[data-copy-zh]').forEach(el => { el.textContent = copy(el.dataset.copyZh, el.dataset.copyEn); });
    const title = copy(frame.getAttribute('data-i18n-title') || frame.title, frame.getAttribute('data-i18n-title-en'));
    frame.title = title;
    status(frame);
  }
  function status(frame) {
    const doc = frame.contentDocument;
    const toolbar = doc?.querySelector('mai-toolbar');
    const output = document.querySelector(`[data-preview-status="${frame.dataset.layoutPreview}"]`);
    if (frame.dataset.layoutPreview === 'narrow' && toolbar) {
      const width = frame.contentWindow.innerWidth;
      const narrow = toolbar.querySelector('.sidebar')?.hasAttribute('data-compact');
      const toolbarWidth = Math.round(toolbar.querySelector('.sidebar')?.getBoundingClientRect().width || 0);
      output.textContent = narrow
        ? copy(`视口 ${width}px · 顶部导航 · 工具栏 ${toolbarWidth}px`, `Viewport ${width}px · Top navigation · Toolbar ${toolbarWidth}px`)
        : copy(`视口 ${width}px · 左侧导航 · 工具栏 ${toolbarWidth}px`, `Viewport ${width}px · Side navigation · Toolbar ${toolbarWidth}px`);
      return;
    }
    output.textContent = toolbar?.state === 'collapsed'
      ? copy('当前：收起 · 64px', 'Current: collapsed · 64px') : copy('当前：展开 · 210px', 'Current: expanded · 210px');
  }
  for (const frame of frames) {
    frame.setAttribute('data-i18n-title', frame.title);
    const custom = frame.dataset.layoutPreview === 'content';
    const heading = custom ? ['我的工作区', 'My workspace'] : ['主内容区', 'Main content'];
    const content = frame.dataset.previewPage === 'sidebar' ? '<main class="main"></main>' : `<main class="main"><section class="sample-content"><h2 data-copy-zh="${heading[0]}" data-copy-en="${heading[1]}">${heading[0]}</h2><p data-copy-zh="由页面提供业务内容，自动占满剩余空间。" data-copy-en="Page content fills the remaining space.">由页面提供业务内容，自动占满剩余空间。</p>${custom ? '<label><span data-copy-zh="草稿标题" data-copy-en="Draft title">草稿标题</span><input aria-label="Draft title" value="Quarterly plan"></label><div class="sample-cards"><article data-copy-zh="项目进度" data-copy-en="Project progress">项目进度</article><article data-copy-zh="待办事项" data-copy-en="Action items">待办事项</article></div>' : ''}</section></main>`;
    const tools = `<mai-toolbar ${frame.dataset.previewPage === 'sidebar' ? '' : 'data-toolbar-demo'} state="${frame.dataset.state}"></mai-toolbar>`;
    const layout = (frame.dataset.previewPage === 'shell' || ['narrow', 'application'].includes(frame.dataset.layoutPreview)) ? `<mai-app-shell>${tools}${content}</mai-app-shell>` : `<div class="toolbar-example">${tools}${content}</div>`;
    frame.addEventListener('load', () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      // Keep demo navigation inside the specimen; no real business navigation is performed.
      doc.addEventListener('click', event => {
        if (event.target.closest('a[href]')) event.preventDefault();
        if (event.target.closest('[data-destination], [data-nav-settings]')) {
          event.preventDefault();
          event.stopPropagation();
          event.target.closest('dialog')?.close();
        }
      }, true);
      const toolbar = doc.querySelector('mai-toolbar');
      if (frame.dataset.previewPage === 'sidebar') appLocales.set(frame, setupToolbarAppDemo(frame, copy));
      if (toolbar) new frame.contentWindow.MutationObserver(() => status(frame)).observe(toolbar, { attributes: true, attributeFilter: ['state'] });
      frame.contentWindow.addEventListener('resize', () => status(frame));
      const sidebar = toolbar?.querySelector('.sidebar');
      if (frame.dataset.layoutPreview === 'narrow' && sidebar) new frame.contentWindow.ResizeObserver(() => status(frame)).observe(sidebar);
      syncFrame(frame);
    });
    if (frame.dataset.previewPage === 'shell' && frame.dataset.layoutPreview === 'narrow') {
      frame.src = new URL('demos/inspire/index.html?preview=shell&v=community-rail-1', root).href;
      continue;
    }
    frame.srcdoc = `<!doctype html><html data-palette="neutral"><head><meta charset="utf-8"><link rel="stylesheet" href="${new URL('tokens/tokens.css',root)}"><link rel="stylesheet" href="${new URL('packages/components/dist/ui.css?v=toolbar-entries-20261231',root)}"><style>body{margin:0}.toolbar-example{display:flex;height:100vh;overflow:hidden}.toolbar-example>.main{flex:1;min-width:0;background:var(--bg-color-page)}.sample-content{padding:32px;font-family:var(--font-sans);color:var(--text-color-primary)}.sample-content h2{margin:0 0 12px;font-size:var(--text-title-large-size)}.sample-content p{color:var(--text-color-secondary)}.sample-content label{display:grid;gap:8px;margin:24px 0}.sample-content input{font:inherit;padding:10px;border:1px solid var(--component-border);border-radius:var(--radius-md);background:var(--background);color:inherit}.sample-cards{display:flex;gap:16px}.sample-cards article{flex:1;padding:24px;background:var(--bg-color-container);border-radius:var(--radius-xl)}</style></head><body data-demo-nav="${frame.dataset.layoutPreview==='navigation'?'my-tasks':'assistant-home'}">${layout}<script src="${new URL('packages/components/dist/mai.iife.js?v=toolbar-entries-20261231',root)}"><\/script>${frame.dataset.previewPage === 'sidebar' ? '' : `<script src="${new URL('js/toolbar-demo.js',root)}"><\/script>`}</body></html>`;
  }
  const narrow = frames.find(frame => frame.dataset.layoutPreview === 'narrow');
  const slider = document.querySelector('[data-preview-slider]');
  // 保持 iframe 的真实视口尺寸，仅在预览区略窄时等比缩放。
  function fitPreview() {
    const panel = narrow.parentElement;
    const width = Number(slider.value);
    const available = panel.parentElement.clientWidth - 2;
    const ratio = available / width;
    const scale = ratio < 0.75 ? 1 : Math.min(1, ratio);
    panel.style.width = Math.ceil(width * scale) + 2 + 'px';
    narrow.style.transform = 'scale(' + scale + ')';
    narrow.style.marginBottom = (narrow.offsetHeight * (scale - 1)) + 'px';
    panel.style.overflow = scale < 1 ? 'hidden' : 'auto';
  }
  new ResizeObserver(fitPreview).observe(narrow.parentElement.parentElement);
  function resizePreview(width) {
    narrow.style.width = width + 'px';
    slider.value = width;
    slider.nextElementSibling.textContent = width + 'px';
    fitPreview();
    document.querySelectorAll('[data-preview-width]').forEach(button => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.previewWidth) === width));
    });
  }
  slider.addEventListener('input', () => resizePreview(slider.valueAsNumber));
  document.querySelectorAll('[data-preview-width]').forEach(button => {
    button.addEventListener('click', () => resizePreview(Number(button.dataset.previewWidth)));
  });
  document.querySelectorAll('[data-toolbar-state]').forEach(button => button.addEventListener('click', () => {
    const frame = frames.find(frame => frame.dataset.layoutPreview === button.dataset.target);
    const toolbar = frame?.contentDocument?.querySelector('mai-toolbar');
    if (toolbar) toolbar.state = button.dataset.toolbarState;
  }));
  document.querySelectorAll('[data-account-target]').forEach(button => button.addEventListener('click', () => frames.find(frame => frame.dataset.layoutPreview === button.dataset.accountTarget)?.contentDocument?.querySelector('[data-user-menu-trigger]')?.click()));
  document.addEventListener('mai-locale', () => frames.forEach(syncFrame));
  new MutationObserver(() => frames.forEach(syncFrame)).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
})();
