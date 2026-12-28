// Page integration only. Files stay in memory and the demos never contact a model.
(() => {
  const { experts, skills, connectors } = window.MARKET_DATA;
  const templates = window.INSPIRE_TEMPLATES;
  const labels = { expert: '专家', skill: '技能', connector: '连接器', tools: '工具', kb: '知识库', template: '模板', project: '项目' };
  const modes = { doc: '文档写作', data: '数据分析', ppt: 'PPT 制作', design: '创意设计', research: '深度研究' };
  const sources = {
    expert: experts, skill: skills, connector: connectors, template: templates,
    tools: [{ title: '联网搜索', description: '搜索互联网获取最新公开信息' }],
    kb: [{ title: '产品资料（示例）' }, { title: '项目文档（示例）' }]
  };
  const pinKey = 'moreai.demo.pinnedSkills';
  const pinned = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(pinKey) || '[]');
    for (const skill of skills) if (ids.includes(skill.id)) pinned.add(skill.id);
  } catch { /* Private browsing can disable storage. */ }

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function button(cls, label, click) {
    const node = element('button', cls, label);
    node.type = 'button';
    node.addEventListener('click', click);
    return node;
  }
  function fileLimit(file) {
    if (/\.(css|scss|tsx?|jsx?|mjs|cjs|vue)$/i.test(file.name)) return 2;
    if (/^text\//.test(file.type) || /\.(txt|md|markdown|csv|json|html?)$/i.test(file.name)) return 5;
    return 50;
  }

  function confirmAction(heading, description, cancelLabel, confirmLabel, action) {
    const dialog = document.createElement('mai-dialog');
    Object.assign(dialog, { heading, description, cancelLabel, confirmLabel, size: 'sm' });
    dialog.addEventListener('submit', action, { once: true });
    dialog.addEventListener('open-change', event => {
      if (!event.detail.open) dialog.remove();
    });
    document.body.append(dialog);
    dialog.show();
    return dialog;
  }

  function attach(host) {
    const home = host.variant === 'home';
    const field = host.querySelector('textarea');
    const send = host.querySelector('.home-send,.composer-send');
    const plus = host.querySelector('.composer-plus');
    const menu = host.querySelector('.composer-plus-menu');
    const panel = host.querySelector('.home-panel,form');
    const strip = element('div', 'cw-strip');
    const status = element('div', 'cw-status');
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.multiple = true;
    upload.hidden = true;
    status.role = 'status';
    panel.prepend(strip);
    host.append(upload, status);
    host.classList.add('cw');
    const picked = new Map();
    const files = new Map();
    let timer, previousMode;
    function activate(label) {
      const tab = Array.from(host.querySelectorAll('.home-mode')).find(t => t.textContent.trim() === label);
      tab?.click();
    }
    host.addEventListener('mode-change', () => previousMode = null);
    function removePick(key) {
      picked.delete(key);
      if (key.startsWith('template:') && previousMode) activate(previousMode);
    }
    function notify(text) {
      status.textContent = text;
      clearTimeout(timer);
      timer = setTimeout(() => status.textContent = '', 3500);
    }
    function render() {
      host.hasAttachments = files.size > 0;
      strip.replaceChildren();
      function chip(key, label, group) {
        const remove = button('cw-chip', '', () => {
          if (group === picked) removePick(key);
          else group.delete(key);
          render();
          field.focus();
        });
        remove.append(element('span', '', label), ' ×');
        remove.title = label;
        remove.setAttribute('aria-label', '移除' + label);
        strip.append(remove);
      }
      files.forEach(file => chip(file.name, file.name, files));
      picked.forEach((item, key) => chip(key, item.title || item.name, picked));
      strip.scrollLeft = strip.scrollWidth;
      host.querySelectorAll('[data-cw-key]').forEach(row => {
        row.setAttribute('aria-pressed', String(picked.has(row.dataset.cwKey)));
      });
    }
    function addFiles(list) {
      let total = Array.from(files.values()).reduce((sum, f) => sum + f.size, 0);
      for (const file of list) {
        const limit = fileLimit(file);
        if (files.has(file.name)) notify('已添加同名文件，请移除后重新选择');
        else if (file.size > limit * 1024 ** 2) notify(file.name + ' 超过 ' + limit + ' MB');
        else if (total + file.size > 200 * 1024 ** 2) notify('附件总大小不能超过 200 MB');
        else {
          files.set(file.name, file);
          total += file.size;
        }
      }
      render();
      field.focus();
    }
    upload.onchange = () => { addFiles(upload.files); upload.value = ''; };
    field.addEventListener('paste', e => {
      const data = e.clipboardData;
      if (!data) return;
      if (data.files.length) {
        e.preventDefault();
        addFiles(data.files);
        return;
      }
      const text = data.getData('text/plain').trim();
      if (Array.from(text).length <= 3000) return;
      e.preventDefault();
      let name = '粘贴文本.txt';
      for (let i = 2; files.has(name); i++) name = '粘贴文本 (' + i + ').txt';
      addFiles([new File([text], name, { type: 'text/plain' })]);
    });
    panel.addEventListener('dragover', e => {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      panel.classList.add('cw-drag');
    });
    panel.addEventListener('dragleave', e => {
      if (!panel.contains(e.relatedTarget)) panel.classList.remove('cw-drag');
    });
    panel.addEventListener('drop', e => {
      panel.classList.remove('cw-drag');
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      addFiles(e.dataTransfer.files);
    });

    const popup = element('div', 'cw-popup');
    popup.popover = 'manual';
    host.append(popup);
    let slash, current = 0;
    function close() {
      slash = null;
      if (popup.matches(':popover-open')) popup.hidePopover();
      if (!menu.hidden) plus.click();
    }
    function select(type, item, key) {
      const fromSlash = !!slash;
      if (slash) {
        field.setRangeText('', slash.start, slash.end, 'end');
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      close();
      if (picked.has(key) && !fromSlash) removePick(key);
      else {
        if (type === 'expert' || type === 'connector' || type === 'template' || type === 'project') {
          for (const k of picked.keys()) if (k.startsWith(type + ':')) picked.delete(k);
        }
        picked.set(key, item);
        if (home && type === 'template') {
          const before = previousMode || host.mode;
          activate(modes[item.tab]);
          previousMode = before;
        }
      }
      render();
      field.focus({ preventScroll: true });
    }
    function fill(box, type, items, query) {
      const list = element('div', 'cw-list');
      function filter(value) {
        list.replaceChildren();
        const q = value.trim().toLowerCase();
        const ordered = type === 'skill'
          ? [...items].sort((a, b) => Number(pinned.has(b.id)) - Number(pinned.has(a.id)))
          : items;
        for (const item of ordered) {
          const title = item.title || item.name;
          if (![title, item.alias, item.description, item.summary, item.tags].join(' ').toLowerCase().includes(q)) continue;
          const key = type + ':' + (item.id ?? title);
          const row = button('cw-row', '', () => select(type, item, key));
          row.dataset.cwKey = key;
          row.setAttribute('aria-pressed', String(picked.has(key)));
          if (item.cover) {
            const img = element('img', 'cw-cover');
            img.alt = '';
            img.loading = 'lazy';
            img.src = item.cover;
            row.append(img);
          }
          row.append(element('span', '', title));
          row.title = item.description || item.summary || title;
          if (type === 'skill' && query === undefined) {
            const line = element('div', 'cw-skill');
            const active = pinned.has(item.id);
            const pin = button('cw-pin', active ? '★' : '☆', () => {
              if (active) pinned.delete(item.id);
              else pinned.add(item.id);
              try { localStorage.setItem(pinKey, JSON.stringify([...pinned])); } catch { /* In-memory only. */ }
              document.dispatchEvent(new Event('composer-pins-change'));
            });
            pin.title = active ? '取消置顶' : '置顶技能';
            pin.setAttribute('aria-label', pin.title + title);
            line.append(row, pin);
            list.append(line);
          } else list.append(row);
        }
        if (!list.childElementCount) list.append(element('div', 'cw-empty', '暂无匹配的' + labels[type]));
        list.scrollTop = 0;
      }
      box.replaceChildren();
      if (query === undefined && type !== 'tools') {
        const input = element('input', 'cw-search');
        input.placeholder = '搜索' + labels[type];
        input.setAttribute('aria-label', input.placeholder);
        input.oninput = () => filter(input.value);
        if (type === 'skill') document.addEventListener('composer-pins-change', input.oninput);
        input.onkeydown = e => {
          if (e.isComposing || e.key !== 'Enter') return;
          e.preventDefault();
          list.querySelector('button')?.click();
        };
        box.append(input);
      }
      filter(query || '');
      box.append(list);
      const tab = { expert: 'experts', skill: 'skills', connector: 'connectors' }[type];
      if (tab && query === undefined) {
        const link = element('a', 'cw-more', '管理' + labels[type] + ' ↗');
        link.href = '../market/index.html?tab=' + tab;
        link.target = '_blank';
        link.rel = 'noopener';
        box.append(link);
      }
    }
    // The glass shell and chat dock create stacking contexts. Keep the whole
    // flyout in the top layer and leave space for the second column.
    menu.popover = 'manual';
    new MutationObserver(() => {
      if (menu.hidden) {
        if (menu.matches(':popover-open')) menu.hidePopover();
        return;
      }
      menu.showPopover();
      const anchor = plus.getBoundingClientRect();
      const width = menu.offsetWidth;
      const side = Math.min(300, innerWidth - width - 16);
      const height = Math.min(310, innerHeight - 16);
      const bottom = Math.max(height + 8, Math.min(innerHeight - 8, anchor.top - 8));
      menu.style.left = Math.max(8, Math.min(anchor.left, innerWidth - width - side - 8)) + 'px';
      menu.style.top = bottom - menu.offsetHeight + 'px';
      menu.style.setProperty('--cw-side', side + 'px');
    }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    for (const sub of menu.querySelectorAll('[data-sub]')) {
      const type = sub.dataset.sub;
      if (sources[type]) fill(sub, type, sources[type]);
    }
    function open(type, anchor, items = sources[type], query) {
      fill(popup, type, items, query);
      if (!popup.matches(':popover-open')) popup.showPopover();
      const rect = anchor.getBoundingClientRect();
      popup.style.left = Math.max(8, Math.min(rect.left, innerWidth - popup.offsetWidth - 8)) + 'px';
      const above = rect.top > innerHeight - rect.bottom;
      popup.style.maxHeight = Math.max(100, (above ? rect.top : innerHeight - rect.bottom) - 16) + 'px';
      popup.style.top = (above ? rect.top - popup.offsetHeight - 6 : rect.bottom + 6) + 'px';
      popup.querySelector('input')?.focus();
    }
    host.addEventListener('plus-select', e => {
      const type = e.detail.key;
      if (type === 'upload') upload.click();
      if (type === 'template' || type === 'kb') open(type, plus);
    });
    document.addEventListener('pointerdown', e => {
      if (!popup.contains(e.target) && popup.matches(':popover-open')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && popup.matches(':popover-open')) { close(); field.focus(); }
    });
    window.addEventListener('resize', close);
    document.addEventListener('scroll', event => {
      if (!host.contains(event.target) && (!menu.hidden || popup.matches(':popover-open'))) close();
    }, true);
    function highlight(rows) {
      rows.forEach((row, i) => row.classList.toggle('is-current', current === i));
      rows[current]?.scrollIntoView({ block: 'nearest' });
    }
    field.addEventListener('input', e => {
      if (e.isComposing) return;
      const end = field.selectionStart;
      const match = field.value.slice(0, end).match(/(?:^|\s)\/([^\s/]*)$/);
      if (!match) return close();
      slash = { start: end - match[1].length - 1, end };
      open('skill', field, skills, match[1]);
      current = 0;
      highlight(popup.querySelectorAll('button'));
    });
    field.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229 || !slash) return;
      const rows = popup.querySelectorAll('button');
      if (!rows.length || !['ArrowUp', 'ArrowDown', 'Enter', 'Tab'].includes(e.key) || e.shiftKey) return close();
      e.preventDefault();
      if (e.key === 'Enter' || e.key === 'Tab') rows[current].click();
      else {
        current = (current + (e.key === 'ArrowUp' ? -1 : 1) + rows.length) % rows.length;
        highlight(rows);
      }
    }, true);

    if (home) {
      const suggestions = host.querySelector('.home-suggest');
      suggestions?.addEventListener('click', event => {
        const target = event.target.closest('button');
        if (!target || !field.value.trim() || target.textContent.trim() === field.value.trim()) return;
        event.stopPropagation();
        confirmAction('替换当前输入？', '输入框里已有内容。替换后原文不会保留。', '取消', '替换', () => {
          host.value = '';
          field.value = '';
          target.click();
        });
      }, true);
      host.addEventListener('suggest', () => host.updateComplete.then(() => field.focus()));
      const projects = () => Array.from(document.querySelectorAll('.sidebar [data-project-entry]'), row => ({
        title: row.querySelector('.nav-text').textContent,
        id: new URL(row.nextElementSibling.querySelector('a').href).searchParams.get('project')
      }));
      const project = button('cw-project', '选择项目', () => {
        open('project', project, projects());
        popup.append(button('cw-more', '＋ 新建项目', () => {
          close();
          const add = document.querySelector('.sidebar [data-project-add]');
          if (!add) return;
          const sidebar = add.closest('.sidebar');
          add.click();
          const input = sidebar.querySelector('.nav-project-name');
          if (!input) return;
          const created = () => {
            const item = projects()[0];
            select('project', item, 'project:' + item.id);
          };
          sidebar.addEventListener('sidebar-projects-changed', created, { once: true });
          input.addEventListener('blur', () => sidebar.removeEventListener('sidebar-projects-changed', created));
        }));
      });
      host.querySelector('.home-speed').before(project);
      const params = new URLSearchParams(location.search);
      const template = templates.find(item => item.id === params.get('template'));
      if (template) {
        select('template', template, 'template:' + template.id);
        const url = new URL(location.href);
        url.searchParams.delete('template');
        history.replaceState(history.state, '', url);
      }
      if (params.has('project')) window.addEventListener('load', () => {
        const item = projects().find(p => p.id === params.get('project'));
        if (item) select('project', item, 'project:' + item.id);
      });
    }

    let stopDialog;
    const stop = button('cw-stop', '', () => {
      stopDialog = confirmAction('停止本次生成？', '停止后将中断当前任务，已保存的内容不会受到影响。',
        '继续生成', '停止生成', () => cancel?.());
    });
    stop.setAttribute('aria-label', '停止生成');
    stop.hidden = true;
    send.after(stop);
    let cancel;
    host.setGenerating = callback => {
      cancel = callback;
      if (!callback) stopDialog?.close();
      stop.hidden = !callback;
      send.hidden = !!callback;
    };
    host.addEventListener('submit', e => {
      if (e.target !== host) return;
      if (cancel) { e.stopImmediatePropagation(); return; }
      close();
      const detail = e.detail;
      detail.files = Array.from(files.values());
      detail.resources = Array.from(picked.values());
      detail.message = [...detail.resources.map(r => r.title || r.name), ...files.keys(), detail.value].filter(Boolean).join('\n');
      files.clear();
      picked.clear();
      previousMode = null;
      render();
    }, true);
  }

  document.querySelectorAll('mai-composer').forEach(host => host.updateComplete.then(() => attach(host)));
})();
