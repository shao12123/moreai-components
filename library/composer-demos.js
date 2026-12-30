// Each specimen owns its data and exercises the public component API.
// Every attachment specimen uses the same built-in rich editor and undo history.
(async () => {
  await customElements.whenDefined('mai-composer');
  const sections = [...document.querySelectorAll('[data-composer-demo]')];
  const hosts = new Map(sections.map(section => [section.dataset.composerDemo, section.querySelector('mai-composer')]));
  const statuses = new Map();
  const counters = new Map();
  const uploads = new Map();
  const urls = new Set();
  const copy = (zh, en) => MoreAI.getLocale() === 'en-US' ? en : zh;
  const nextId = key => { const next = (counters.get(key) || 0) + 1; counters.set(key, next); return next; };
  const result = (key, message) => {
    statuses.set(key, message);
    const output = document.getElementById(`demo-${key}-result`);
    output.removeAttribute('data-i18n');
    output.textContent = message();
  };
  const ownEvent = (host, event) => event.target === host && event instanceof CustomEvent;
  const fileIcon = file => file.type.startsWith('image/') ? 'tupian' : file.type.startsWith('video/') ? 'shipin'
    : /\.(pptx?|pdf)$/i.test(file.name) ? 'wendang-PPT' : /\.(xlsx?|csv)$/i.test(file.name) ? 'wendang-xlsx' : 'wendang';

  async function addFiles(key, files) {
    const host = hosts.get(key);
    if (host.disabled || !host.editor) return;
    for (const file of files) {
      const id = `${key}:file:${nextId(key)}`;
      let preview;
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const src = URL.createObjectURL(file); urls.add(src);
        preview = { type: file.type.startsWith('video/') ? 'video' : 'image', src };
      }
      host.insertAttachment({ id, label: file.name, icon: fileIcon(file), preview });
      if (file.type.startsWith('text/') || /\.(txt|md|csv|json)$/i.test(file.name)) {
        const text = await file.text();
        host.attachments = host.attachments.map(item => item.id === id ? { ...item, preview: { type: 'text', text } } : item);
      }
    }
  }

  for (const section of sections) {
    const key = section.dataset.composerDemo;
    const host = hosts.get(key);
    host.suggestions = [];
    host.creditsHidden = key !== 'credits';
    const upload = document.createElement('input'); upload.type = 'file'; upload.multiple = true; upload.hidden = true;
    section.append(upload); uploads.set(key, upload);
    upload.addEventListener('change', () => { void addFiles(key, Array.from(upload.files || [])); upload.value = ''; });
    host.addEventListener('files-add', event => { if (ownEvent(host, event)) void addFiles(key, event.detail.files); });
    host.addEventListener('plus-select', event => {
      if (!ownEvent(host, event)) return;
      if (event.detail.key === 'upload' && host.editor) { upload.click(); return; }
      result(key, () => copy('已选择工具菜单项目。', 'A tool menu item was selected.'));
    });
    host.addEventListener('submit', event => {
      if (!ownEvent(host, event)) return;
      const value = event.detail.value;
      result(key, () => copy('已记录演示发送：', 'Demo submission recorded: ') + value.replaceAll('\uFFFC', copy('［附件］', '[attachment]')));
    });
    if (['inline', 'history', 'mention', 'skill', 'attachment', 'preview'].includes(key)) {
      host.addEventListener('editor-change', event => {
        if (!ownEvent(host, event)) return;
        const { attachmentIds, mentionIds } = event.detail;
        result(key, () => copy(`当前包含 ${attachmentIds.length} 个附件、${mentionIds.length} 个资源引用。`, `Contains ${attachmentIds.length} attachment(s) and ${mentionIds.length} resource reference(s).`));
      });
    }
  }

  // The plain-text example deliberately does not mix in attachments.
  hosts.get('text').toolsContent = document.createElement('span');
  hosts.get('mode').addEventListener('mode-change', event => {
    void hosts.get('mode').updateComplete.then(() => result('mode', () => copy('当前模式：', 'Current mode: ') + (hosts.get('mode').querySelector('.home-mode[aria-selected=true]')?.textContent.trim() || event.detail.mode)));
  });
  hosts.get('speed').addEventListener('speed-change', event => {
    void hosts.get('speed').updateComplete.then(() => result('speed', () => copy('当前速度：', 'Current speed: ') + (hosts.get('speed').querySelector('.home-speed-btn')?.textContent.trim() || event.detail.speed)));
  });
  hosts.get('suggestion').addEventListener('suggest', event => {
    result('suggestion', () => copy('已填入建议词：', 'Suggestion inserted: ') + event.detail.value);
  });
  document.getElementById('demo-inline-add').addEventListener('mousedown', event => event.preventDefault());
  document.getElementById('demo-inline-add').addEventListener('click', () => {
    const count = nextId('inline');
    hosts.get('inline').insertAttachment({ id: `inline:template:${count}`, label: copy(`参考模板 ${count}`, `Reference ${count}`), icon: 'wendang-PPT' });
  });
  document.getElementById('demo-history-undo').addEventListener('click', () => {
    const changed = hosts.get('history').undo();
    result('history', () => changed ? copy('已撤销上一步编辑。', 'The last edit was undone.') : copy('没有可撤销的编辑。', 'There is no edit to undo.'));
  });
  document.getElementById('demo-history-redo').addEventListener('click', () => {
    const changed = hosts.get('history').redo();
    result('history', () => changed ? copy('已重做上一步编辑。', 'The edit was redone.') : copy('没有可重做的编辑。', 'There is no edit to redo.'));
  });
  document.getElementById('demo-attachment-state').addEventListener('change', event => {
    const host = hosts.get('attachment');
    const item = { id: 'attachment:report', label: 'Report.pdf', icon: 'wendang-pdf', status: event.target.value };
    if (host.attachments.some(existing => existing.id === item.id)) host.attachments = host.attachments.map(existing => existing.id === item.id ? item : existing);
    else host.insertAttachment(item);
    result('attachment', () => copy('已更新附件展示状态。', 'The attachment display state was updated.'));
  });
  document.getElementById('demo-preview-file').addEventListener('click', () => uploads.get('preview').click());

  const projectData = [{ id: 'plan', zh: '产品规划', en: 'Product planning' }, { id: 'research', zh: '用户研究', en: 'User research' }];
  const syncProjects = () => { hosts.get('project').projects = projectData.map(item => ({ id: item.id, label: copy(item.zh, item.en) })); };
  hosts.get('project').projectCreateEnabled = true;
  hosts.get('project').addEventListener('project-change', event => {
    hosts.get('project').projectId = event.detail.projectId;
    result('project', () => {
      const selected = projectData.find(item => item.id === event.detail.projectId);
      return copy('当前项目：', 'Current project: ') + (selected ? copy(selected.zh, selected.en) : copy('默认', 'Default'));
    });
  });
  hosts.get('project').addEventListener('project-create', () => {
    const count = nextId('project'), id = `local-${count}`;
    projectData.push({ id, zh: `本地示例 ${count}`, en: `Local sample ${count}` }); syncProjects(); hosts.get('project').projectId = id;
    result('project', () => copy('已添加本地示例项目，未请求服务端。', 'A local sample project was added; no server request was made.'));
  });
  document.getElementById('demo-send-state').addEventListener('change', event => {
    hosts.get('send').sendState = event.target.value;
    result('send', () => copy('发送状态已更新，输入内容保留。', 'Submit state updated; input was preserved.'));
  });
  document.getElementById('demo-disabled-toggle').addEventListener('change', event => {
    hosts.get('disabled').disabled = event.target.checked;
    result('disabled', () => hosts.get('disabled').disabled ? copy('组件已禁用。', 'The composer is disabled.') : copy('组件已启用，可继续编辑。', 'The composer is enabled for editing.'));
  });
  document.getElementById('demo-credits-restore').addEventListener('click', () => { hosts.get('credits').creditsHidden = false; });
  hosts.get('credits').addEventListener('credits-dismiss', () => result('credits', () => copy('积分提示已关闭。', 'Credits notice dismissed.')));
  hosts.get('credits').addEventListener('upgrade', () => result('credits', () => copy('已触发升级入口，本例不发起购买。', 'Upgrade was requested; this example does not start a purchase.')));

  const connectorData = [
    { id: 'docs', zh: '团队文档', en: 'Team documents', glyph: 'D', tone: 'blue' },
    { id: 'database', zh: '业务数据库', en: 'Database', glyph: 'B', tone: 'green' },
    { id: 'messages', zh: '消息服务', en: 'Messages', glyph: 'M', tone: 'purple' },
    { id: 'search', zh: '搜索服务', en: 'Search', glyph: 'S', tone: 'orange' },
  ];
  const experts = [{ id: 'writing', zh: '写作专家', en: 'Writing expert', glyph: 'W' }, { id: 'data', zh: '数据分析专家', en: 'Data expert', glyph: 'D' }];
  const enabled = new Set(['docs']);
  let selectedExpert = 'writing';
  const toolAreas = new Map();
  const glyph = name => { const node = document.createElement('mai-icon'); node.name = name; node.size = 'sm'; return node; };
  const avatar = (letter, tone = 'blue') => { const node = document.createElement('span'); node.className = 'composer-demo-resource-avatar'; node.dataset.tone = tone; node.textContent = letter; node.setAttribute('aria-hidden', 'true'); return node; };
  hosts.get('skill').renderMentionIcon = item => {
    const element = avatar(item.id === 'analysis' ? 'D' : 'W', item.id === 'analysis' ? 'orange' : 'blue');
    element.style.width = element.style.height = '14px';
    return { element };
  };
  const syncCustomTools = () => {
    for (const [key, { root, bound, button, action }] of toolAreas) {
      root.setAttribute('aria-label', copy('自定义工具区', 'Custom tool area'));
      button.setAttribute('aria-label', copy('自定义工具菜单', 'Custom tools menu'));
      action.textContent = copy('添加示例附件', 'Add a sample attachment');
      bound.replaceChildren();
      if (key === 'tools') {
        const note = document.createElement('span'); note.className = 'composer-demo-tools-label'; note.textContent = copy('自定义工具区', 'Custom tool area'); bound.append(note);
      }
      if (key === 'connectors' && enabled.size) {
        const group = document.createElement('button'); group.type = 'button'; group.className = 'composer-demo-connectors';
        group.setAttribute('aria-label', copy('已开启的连接器', 'Enabled connectors'));
        group.ariaDescription = connectorData.filter(item => enabled.has(item.id)).map(item => copy(item.zh, item.en)).join(' / ');
        const icons = document.createElement('span'); icons.className = 'composer-demo-connector-stack';
        connectorData.filter(item => enabled.has(item.id)).slice(0, 3).forEach(item => icons.append(avatar(item.glyph, item.tone)));
        group.append(icons);
        if (enabled.size > 3) { const count = document.createElement('span'); count.textContent = `+${enabled.size - 3}`; group.append(count); }
        group.addEventListener('click', () => { document.querySelector('[data-demo-connector]').focus(); result(key, () => copy('可通过上方开关调整连接器开启状态。', 'Use the switches above to change enabled connectors.')); });
        bound.append(group);
      }
      if (key === 'expert' && selectedExpert) {
        const expert = experts.find(item => item.id === selectedExpert);
        const chip = document.createElement('span'); chip.className = 'composer-demo-expert';
        const mark = document.createElement('span'); mark.className = 'composer-demo-expert-mark'; mark.append(avatar(expert.glyph));
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'composer-demo-expert-remove';
        remove.setAttribute('aria-label', copy('移除专家', 'Remove expert')); remove.append(glyph('guanbi-xiao'));
        remove.addEventListener('mousedown', event => event.preventDefault());
        remove.addEventListener('click', () => { selectedExpert = ''; document.getElementById('demo-expert-select').value = ''; syncCustomTools(); hosts.get(key).editor.focus(); result(key, () => copy('专家已移除，正文保持不变。', 'Expert removed; the message is unchanged.')); });
        mark.append(remove); const label = document.createElement('span'); label.textContent = copy(expert.zh, expert.en); chip.append(mark, label); bound.append(chip);
      }
    }
  };
  for (const key of ['tools', 'connectors', 'expert']) {
    const root = document.createElement('div'); root.className = 'composer-demo-custom-tools'; root.setAttribute('role', 'group');
    root.setAttribute('aria-label', copy('自定义工具区', 'Custom tool area'));
    const button = document.createElement('button'); button.type = 'button'; button.className = 'home-icon-btn'; button.setAttribute('aria-haspopup', 'menu'); button.setAttribute('aria-expanded', 'false'); button.append(glyph('jia'));
    const menu = document.createElement('div'); menu.className = 'composer-demo-tool-menu'; menu.popover = 'auto'; menu.hidden = true; menu.role = 'menu';
    const action = document.createElement('button'); action.type = 'button'; action.role = 'menuitem'; menu.append(action);
    button.addEventListener('click', () => {
      if (menu.matches(':popover-open')) { menu.hidePopover(); return; }
      menu.hidden = false; menu.showPopover(); const box = button.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(box.left, innerWidth - menu.offsetWidth - 8)) + 'px';
      menu.style.top = (box.top >= menu.offsetHeight + 8 ? box.top - menu.offsetHeight - 8 : box.bottom + 8) + 'px';
    });
    menu.addEventListener('toggle', event => { const open = event.newState === 'open'; button.setAttribute('aria-expanded', String(open)); if (!open) menu.hidden = true; });
    action.addEventListener('click', () => { menu.hidePopover(); hosts.get(key).insertAttachment({ id: `${key}:sample:${nextId(key)}`, label: 'Sample.txt', icon: 'wendang' }); });
    const bound = document.createElement('div'); bound.className = 'composer-demo-bound-resources'; root.append(button, bound, menu);
    hosts.get(key).toolsContent = root; toolAreas.set(key, { root, bound, button, action });
  }
  document.querySelectorAll('[data-demo-connector]').forEach(control => control.addEventListener('change', () => {
    if (control.checked) enabled.add(control.dataset.demoConnector); else enabled.delete(control.dataset.demoConnector);
    syncCustomTools(); result('connectors', () => copy(`已开启 ${enabled.size} 个连接器。`, `${enabled.size} connector(s) enabled.`));
  }));
  document.getElementById('demo-expert-select').addEventListener('change', event => { selectedExpert = event.target.value; syncCustomTools(); result('expert', () => copy('专家选择已更新，正文保持不变。', 'Expert selection updated; the message is unchanged.')); });
  document.getElementById('demo-skill-select').addEventListener('change', event => {
    const host = hosts.get('skill'), item = host.mentions.find(item => item.id === event.target.value);
    event.target.value = ''; if (!item) return;
    if (!host.editor.snapshot().mentionIds.includes(item.id)) {
      const editor = host.editor, token = `@${item.label} `;
      const value = editor.value.slice(0, editor.selectionStart) + token + editor.value.slice(editor.selectionEnd);
      editor.replaceValue(value, editor.selectionStart + token.length);
    }
    host.editor.focus(); result('skill', () => copy('技能已作为正文标签插入，可删除并撤销。', 'The skill is an inline tag; remove it or restore it with undo.'));
  });

  function applyLocale() {
    syncCustomTools();
    hosts.get('skill').mentions = [{ id: 'analysis', kind: 'skill', icon: 'jineng', label: copy('数据分析', 'Data analysis') }, { id: 'writing', kind: 'skill', icon: 'wendang', label: copy('文档写作', 'Document writing') }];
    syncProjects();
    hosts.get('suggestion').suggestions = [{ label: copy('整理会议要点', 'Summarize meeting notes'), value: copy('请将会议记录整理为关键结论、待办事项和负责人。', 'Organize the meeting notes into key decisions, action items and owners.') }, { label: copy('写一份项目计划', 'Draft a project plan'), value: copy('请撰写一份包含目标、里程碑、分工和风险的项目计划。', 'Draft a project plan with goals, milestones, responsibilities and risks.') }];
    hosts.get('mention').mentions = [
      { id: 'analysis', kind: 'skill', icon: 'jineng', label: copy('数据分析', 'Data analysis') },
      { id: 'documents', kind: 'connector', icon: 'lianjie', label: copy('团队文档', 'Team documents') },
    ];
    hosts.get('mention').placeholder = copy('输入 / 或“请使用/”选择资源', 'Type / to select a resource');
    hosts.get('send').sendDisabledReason = copy('演示：等待前置条件', 'Demo: waiting for a prerequisite');
    hosts.get('credits').creditsText = copy('还剩 90 积分', '90 credits remaining');
    void Promise.all([...hosts.values()].map(host => host.updateComplete)).then(() => { for (const [key, message] of statuses) result(key, message); });
  }
  applyLocale();
  hosts.get('skill').value = `@${copy('数据分析', 'Data analysis')} `;
  hosts.get('inline').value = copy('请在这段文字中插入参考模板。', 'Insert a reference within this sentence.');
  hosts.get('history').value = copy('删除附件后，试试撤销与重做。', 'Remove the attachment, then try undo and redo.');
  hosts.get('history').attachments = [{ id: 'history:reference', label: 'Reference.pptx', icon: 'wendang-PPT' }];
  hosts.get('attachment').attachments = [{ id: 'attachment:report', label: 'Report.pdf', icon: 'wendang-pdf', status: 'ready' }];
  hosts.get('preview').attachments = [{ id: 'preview:notes', label: 'Notes.txt', icon: 'wendang', preview: { type: 'text', text: copy('这是本地预览内容，不会上传到服务端。', 'This preview stays local and is not uploaded.') } }];
  hosts.get('send').value = copy('这是一条演示消息。', 'This is a demo message.');
  hosts.get('disabled').value = copy('这段内容处于禁用状态。', 'This content is currently disabled.');
  hosts.get('disabled').attachments = [{ id: 'disabled:reference', label: 'Reference.pdf', icon: 'wendang-pdf' }];
  for (const [key] of hosts) if (!statuses.has(key)) result(key, () => copy('等待操作', 'Ready for interaction'));
  document.addEventListener('mai-locale', applyLocale);
  // All home specimens use the same empty-and-unfocused rim rule.
  await Promise.all([...hosts.values()].map(host => host.updateComplete));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rims = new Map([...hosts.values()].filter(host => host.variant === 'home').map(host => [host, createEdgeLight(host, reduced)]));
  const visible = new Set();
  const syncRim = host => {
    const hasContent = Boolean(host.value?.trim() || host.attachments?.length || host.hasAttachments);
    if (visible.has(host) && !hasContent && !host.matches(':focus-within')) rims.get(host).resume();
    else rims.get(host).hide();
  };
  const rimListeners = [];
  rims.forEach((_rim, host) => {
    const update = () => requestAnimationFrame(() => syncRim(host));
    for (const event of ['focusin', 'focusout', 'input', 'change', 'editor-change', 'suggest', 'files-add', 'submit']) {
      host.addEventListener(event, update); rimListeners.push(() => host.removeEventListener(event, update));
    }
  });
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
      syncRim(entry.target);
    }
  }, { root: document.querySelector('.lib-main'), rootMargin: '240px' });
  rims.forEach((_rim, host) => visibility.observe(host));
  window.addEventListener('pagehide', () => { visibility.disconnect(); rimListeners.forEach(remove => remove()); rims.forEach(rim => rim.hide()); });
  window.addEventListener('pagehide', () => { urls.forEach(url => URL.revokeObjectURL(url)); urls.clear(); });
})();
