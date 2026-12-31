// Local host simulation: demonstrates the production API without contacting services.
window.setupToolbarAppDemo = function (frame, copy) {
  const doc = frame.contentDocument, toolbar = doc.querySelector('mai-toolbar');
  const output = document.getElementById('toolbar-event-log');
  let count = 1;
  const model = {
    organization: { id: 'workspace', name: 'MoreAI Workspace' },
    navigation: [],
    projects: { createEnabled: true, items: [{ id: 'p1', label: 'Design system', children: [{ id: 's1', label: 'Sprint planning' }], actions: [] }] },
    recent: { items: [{ id: 's1', label: 'Sprint planning' }], hasMore: true },
    user: { id: 'user', name: 'Alex', plan: 'Pro', credits: 100, actions: [] },
    calendar: true,
  };
  function update() { toolbar.data = { ...model }; }
  function translate() {
    model.navigation = [
      { id: 'home', label: copy('工作助手', 'Assistant'), icon: 'AIzhushou', href: '/dashboard/conversations' },
      { id: 'apps', label: copy('应用与资源', 'Apps and resources'), icon: 'gaishu', children: [
        { id: 'inspire', label: copy('灵感社区', 'Inspiration'), href: '/dashboard/inspire' },
        { id: 'disabled', label: copy('暂不可用', 'Unavailable'), disabled: true },
      ] },
    ];
    model.promotion = { label: copy('升级套餐', 'Upgrade plan') };
    model.user.actions = [{ id: 'settings', label: copy('系统设置', 'Settings') }, { id: 'logout', label: copy('退出登录', 'Sign out') }];
    model.projects.items = model.projects.items.map(item => ({ ...item, actions: [{ id: 'rename', label: copy('重命名', 'Rename') }, { id: 'delete', label: copy('删除', 'Delete') }] }));
    update();
  }
  function log(name, detail) {
    const { anchor, ...payload } = detail;
    output.removeAttribute('data-i18n'); output.textContent = `${name}: ${JSON.stringify(payload)}`;
  }
  toolbar.activeId = 'home'; translate();
  toolbar.addEventListener('navigate', event => { toolbar.activeId = event.detail.id; log('navigate', event.detail); });
  toolbar.addEventListener('action', event => {
    log('action', event.detail);
    if (event.detail.action === 'project-create') {
      model.projects = { ...model.projects, loading: false, items: [...model.projects.items, { id: `p${++count}`, label: `Project ${count}` }] }; translate();
    }
  });
  for (const name of ['state-change', 'group-change']) toolbar.addEventListener(name, event => log(name, event.detail));
  document.querySelector('[data-app-update]').addEventListener('click', () => {
    model.user = { ...model.user, credits: model.user.credits + 10 };
    model.projects = { ...model.projects, loading: false, items: [{ id: 'p1', label: 'Design system', children: [{ id: 's1', label: 'Sprint planning' }] }] };
    model.recent = { ...model.recent, loading: false, items: [{ id: 's1', label: 'Sprint planning' }] };translate();
  });
  document.querySelector('[data-app-loading]').addEventListener('click', () => { model.projects = { ...model.projects, loading: true };model.recent = { ...model.recent, loading: true };update(); });
  document.querySelector('[data-app-empty]').addEventListener('click', () => { model.projects = { ...model.projects, loading: false, items: [] };model.recent = { ...model.recent, loading: false, hasMore: false, items: [] };update(); });
  const footer = doc.createElement('button');footer.type = 'button';footer.className = 'home-upgrade';footer.textContent = copy('签到获取积分', 'Check in for credits');
  footer.addEventListener('click', () => { model.user = { ...model.user, credits: model.user.credits + 10 };update();log('host-footer', { credits: model.user.credits }); });
  document.querySelector('[data-app-footer]').addEventListener('click', () => { toolbar.footerContent = toolbar.footerContent ? undefined : footer; });
  return () => { footer.textContent = copy('签到获取积分', 'Check in for credits');translate(); };
};
