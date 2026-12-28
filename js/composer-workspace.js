// Page integration only. Files stay in memory and the demos never contact a model.
(() => {
  const marketRoot = new URL('../demos/market/', document.currentScript.src);
  const selector = document.currentScript.dataset.target || 'mai-composer';
  const { experts, skills, connectors } = window.MARKET_DATA;
  const enabled = window.demoConnectors;
  const templates = window.INSPIRE_TEMPLATES;
  const labels = { expert: '专家', skill: '技能', connector: '连接器', tools: '工具', kb: '知识库', template: '模板', project: '项目' };
  const modes = { doc: '文档写作', data: '数据分析', ppt: 'PPT 制作', design: '创意设计', research: '深度研究' };
  const sources = {
    expert: experts, skill: skills, connector: connectors, template: templates,
    kb: [{ title: '产品资料（示例）' }, { title: '项目文档（示例）' }]
  };
  const pinKeys = { skill: 'moreai.demo.pinnedSkills', expert: 'moreai.demo.pinnedExperts' };
  const pins = {};
  for (const [type, key] of Object.entries(pinKeys)) {
    pins[type] = new Set();
    try {
      const ids = JSON.parse(localStorage.getItem(key) || '[]');
      for (const item of sources[type]) if (ids.includes(item.id)) pins[type].add(item.id);
    } catch { /* Private browsing can disable storage. */ }
  }

  function marketLink(tab, label, glyph) {
    const link = element('a', 'cw-more', label);
    link.prepend(icon(glyph));
    link.href = new URL('index.html?tab=' + tab, marketRoot).href;
    link.target = '_blank';
    link.rel = 'noopener';
    return link;
  }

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
  function icon(name) {
    const glyph = element('mai-icon', 'cw-icon');
    glyph.name = name;
    glyph.size = 'sm';
    return glyph;
  }
  function resourceIcon(type, item) {
    if (type === 'connector' && !item.iconUrl) {
      const mark = element('span', 'cw-letter', item.iconText || item.title[0]);
      mark.style.background = item.iconColor.replace(')', ', var(--color-blue-1))');
      mark.setAttribute('aria-hidden', 'true');
      return mark;
    }
    if (item.iconUrl) {
      const avatar = element('img', 'cw-avatar');
      avatar.alt = '';
      avatar.src = new URL(item.iconUrl, marketRoot).href;
      return avatar;
    }
    if (type === 'file') {
      if (/\.mp4$/i.test(item.name)) return icon('shipin');
      if (/\.(md|markdown)$/i.test(item.name)) return icon('wendang-md');
      if (/\.(css|scss|tsx?|jsx?|mjs|cjs|vue)$/i.test(item.name)) return icon('daima-wenjian');
      if (/\.pdf$/i.test(item.name)) return icon('wendang-pdf');
      if (/\.(xlsx?|csv)$/i.test(item.name)) return icon('wendang-xlsx');
      if (/\.pptx?$/i.test(item.name)) return icon('wendang-PPT');
      if (item.type.startsWith('image/')) return icon('tupian');
    }
    return icon({ skill: 'jineng', connector: 'lianjie', template: 'wendang-PPT',
      kb: 'wenjian2' }[type] || 'wendang');
  }
  function fileLimit(file) {
    if (/\.(css|scss|tsx?|jsx?|mjs|cjs|vue)$/i.test(file.name)) return 2;
    if (file.type.startsWith('image/') && !/^image\/(png|jpeg|gif|webp)$/i.test(file.type)) return 5;
    if (/^text\//.test(file.type) || /\.(txt|md|markdown|csv|json|html?)$/i.test(file.name)) return 5;
    return 50;
  }

  const formats = '.docx .pdf .pptx .txt .md .html .htm .xlsx .csv .png .jpg .jpeg .gif .webp .mp4 .zip';
  const tools = [
    { name: '联网搜索', paths: '<circle cx="8" cy="8" r="6.5"/><ellipse cx="8" cy="8" rx="3" ry="6.5"/><path d="M1.5 8h13"/>' },
    { name: '终端命令', paths: '<rect x="1" y="2" width="14" height="12" rx="2"/><path d="m4 5 3 3-3 3m4 0h4"/>' }
  ];
  // These switches only set context for the local demonstration.
  const disabledTools = new Set();
  function fillTools(box) {
    const rows = tools.map(tool => {
      const row = button('cw-tool', '', () => {
        if (disabledTools.has(tool.name)) disabledTools.delete(tool.name);
        else disabledTools.add(tool.name);
        document.querySelectorAll('.cw-tool').forEach(control => {
          control.setAttribute('aria-checked', String(!disabledTools.has(control.textContent)));
        });
      });
      row.setAttribute('role', 'switch');
      row.setAttribute('aria-checked', String(!disabledTools.has(tool.name)));
      row.innerHTML = '<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true">' + tool.paths + '</svg>';
      row.append(tool.name, element('span', 'cw-switch'));
      return row;
    });
    box.replaceChildren(...rows, element('hr', 'cw-divider'), marketLink('connectors', '连接器', 'lianjie'));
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
    plus.title = home ? '可添加文件、专家、技能、连接器' : '可添加文件、模板、专家、技能、连接器';
    const menu = host.querySelector('.composer-plus-menu');
    menu.addEventListener('click', event => {
      if (event.target.closest('a.cw-more')) close();
    });
    const panel = host.querySelector('.home-panel,form');
    const strip = element('div', 'cw-strip');
    const status = element('div', 'cw-status');
    const upload = document.createElement('input');
    upload.type = 'file';
    upload.multiple = true;
    upload.accept = formats.replaceAll(' ', ',');
    upload.hidden = true;
    status.role = 'status';
    if (home) field.before(strip);
    else panel.prepend(strip);
    const resources = element('div', 'cw-bound');
    const group = button('cw-connectors', '', () => {
      if (group.getAttribute('aria-expanded') === 'true') return close();
      close();
      open('connector', group);
      group.setAttribute('aria-expanded', 'true');
    });
    group.setAttribute('aria-label', '连接器');
    group.setAttribute('aria-expanded', 'false');
    plus.parentElement.after(group, resources);
    function syncConnectors() {
      const list = enabled.list();
      group.hidden = !list.length;
      group.title = list.map(item => item.title).join('、');
      group.replaceChildren(...list.slice(0, 3).map(item => resourceIcon('connector', item)));
      if (list.length > 3) group.append(element('span', 'cw-count', '+' + (list.length - 3)));
      host.querySelectorAll('[data-connector-id]').forEach(row => {
        row.setAttribute('aria-checked', String(enabled.has(row.dataset.connectorId)));
      });
    }
    document.addEventListener('demo-connectors-change', syncConnectors);
    syncConnectors();
    const projectName = element('span', 'cw-project-name');
    host.append(upload, status);
    host.classList.add('cw');
    const picked = new Map();
    const files = new Map();
    const pasted = new WeakMap();
    const hint = element('div', 'cw-hint');
    hint.popover = 'manual';
    hint.role = 'tooltip';
    host.append(hint);
    let hintTimer, mediaURL;
    function hideHint() {
      clearTimeout(hintTimer);
      if (hint.matches(':popover-open')) hint.hidePopover();
      hint.replaceChildren();
      if (mediaURL) URL.revokeObjectURL(mediaURL);
      mediaURL = null;
    }
    function bindHint(anchor, content, right = false) {
      function show() {
        hideHint();
        hintTimer = setTimeout(() => {
          if (!anchor.getClientRects().length) return;
          content();
          hint.showPopover();
          const rect = anchor.getBoundingClientRect();
          const bounds = right ? menu.getBoundingClientRect() : rect;
          const beside = right && bounds.right + hint.offsetWidth + 20 <= innerWidth;
          const x = beside ? bounds.right + 8 : bounds.left;
          const above = bounds.top > hint.offsetHeight + 20 || bounds.top > innerHeight - bounds.bottom;
          const y = beside ? rect.top : above ? bounds.top - hint.offsetHeight - 8 : bounds.bottom + 8;
          hint.style.left = Math.max(12, Math.min(x, innerWidth - hint.offsetWidth - 12)) + 'px';
          hint.style.top = Math.max(12, Math.min(y, innerHeight - hint.offsetHeight - 12)) + 'px';
        }, 220);
      }
      anchor.addEventListener('mouseenter', show);
      anchor.addEventListener('focusin', show);
      anchor.addEventListener('mouseleave', hideHint);
      anchor.addEventListener('focusout', hideHint);
    }
    bindHint(menu.querySelector('[data-plus=upload]'), () => {
      hint.append(element('strong', '', '添加附件'),
        element('div', '', '支持 ' + formats),
        element('div', '', '附件合计不超过 200 MB'),
        element('div', '', '文档 / 视频 / 压缩包每份最多 50 MB，JPEG、PNG、GIF、WebP 每张最多 50 MB'),
        element('div', '', '其他支持的图片每张最多 5 MB'),
        element('div', '', '纯文本每份最多 5 MB，源代码每份最多 2 MB'));
    }, true);
    function bindPreview(tag, file) {
      const text = pasted.get(file);
      const video = file.type === 'video/mp4';
      if (!text && !video && !file.type.startsWith('image/')) return;
      tag.removeAttribute('title');
      bindHint(tag, () => {
        if (text) {
          hint.append(element('strong', '', Array.from(text).length + ' 字符'), element('pre', '', text.slice(0, 500)));
        } else {
          const media = element(video ? 'video' : 'img', 'cw-preview');
          mediaURL = URL.createObjectURL(file);
          media.src = mediaURL;
          hint.append(media);
        }
      });
    }
    let timer, previousMode;
    function activate(label) {
      const tab = Array.from(host.querySelectorAll('.home-mode')).find(t => t.textContent.trim() === label || modes[t.dataset.modeKey] === label);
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
      hideHint();
      strip.replaceChildren();
      resources.replaceChildren();
      function chip(key, item, group) {
        const type = group === files ? 'file' : key.split(':')[0];
        const label = item.title || item.name;
        const tag = element('span', 'cw-chip cw-' + type);
        tag.title = label;
        if (type === 'file') bindPreview(tag, item);
        const mark = element('span', 'cw-mark');
        const remove = button('cw-remove', '', () => {
          if (group === picked) removePick(key);
          else group.delete(key);
          render();
          field.focus();
        });
        remove.append(icon('guanbi-xiao'));
        remove.title = '移除' + label;
        remove.setAttribute('aria-label', remove.title);
        mark.append(resourceIcon(type, item), remove);
        tag.append(mark, element('span', 'cw-label', label));
        const target = type === 'expert' ? resources : strip;
        if (type === 'expert') target.prepend(tag);
        else target.append(tag);
      }
      files.forEach(file => chip(file.name, file, files));
      let selected;
      picked.forEach((item, key) => {
        if (key.startsWith('project:')) selected = item;
        else chip(key, item, picked);
      });
      if (home) {
        projectName.textContent = selected?.title || '选择项目';
        projectName.parentElement.title = projectName.textContent;
        projectName.parentElement.classList.toggle('is-selected', !!selected);
      }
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
      const file = new File([text], name, { type: 'text/plain' });
      pasted.set(file, text);
      addFiles([file]);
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
      hideHint();
      slash = null;
      group.setAttribute('aria-expanded', 'false');
      projectName.parentElement?.setAttribute('aria-expanded', 'false');
      if (popup.matches(':popover-open')) popup.hidePopover();
      if (!menu.hidden) plus.click();
    }
    // Visual briefs use a prompt and a local HTML slide reference, just like the landing catalog.
    let briefFile;
    function applyBrief(item) {
      const apply = () => {
        const doc = document.implementation.createHTMLDocument(item.name);
        const meta = doc.createElement('meta');
        meta.setAttribute('charset', 'utf-8');
        doc.head.prepend(meta);
        doc.documentElement.lang = 'zh-CN';
        for (const [index, src] of item.previews.entries()) {
          const slide = doc.createElement('img');
          slide.src = src;
          slide.alt = item.name + ' / ' + (index + 1);
          slide.style.cssText = 'display:block;width:100%;max-width:1280px;margin:0 auto 16px;break-after:page';
          doc.body.append(slide);
        }
        const filename = item.name + '.html';
        if (files.has(filename) && files.get(filename) !== briefFile) return notify('请先移除同名附件');
        const reference = new File(['<!doctype html>', doc.documentElement.outerHTML], filename, { type: 'text/html' });
        if (briefFile && files.get(briefFile.name) === briefFile) files.delete(briefFile.name);
        briefFile = reference;
        for (const k of picked.keys()) if (k.startsWith('template:')) picked.delete(k);
        activate(modes[item.tab]);
        const task = item.tab === 'design' ? '制作设计提案' : '撰写研究报告，并注明数据来源';
        host.value = '请参考附件《' + item.name + '》的内容和版式，' + task + '。' + item.description;
        addFiles([reference]);
        host.updateComplete.then(() => field.focus({preventScroll: true}));
      };
      if (!host.value.trim()) return apply();
      confirmAction('替换当前输入？', '将使用模板提示词和参考文件，保留其他附件。', '取消', '替换', apply);
    }
    function select(type, item, key) {
      const fromSlash = !!slash;
      if (slash) {
        field.setRangeText('', slash.start, slash.end, 'end');
        field.dispatchEvent(new Event('input', { bubbles: true }));
      }
      close();
      if (home && type === 'template' && ['design', 'research'].includes(item.tab)) {
        return applyBrief(item);
      }
      if (type === 'project' && !item) {
        for (const k of picked.keys()) if (k.startsWith('project:')) picked.delete(k);
      } else if (picked.has(key) && !fromSlash && type !== 'project') removePick(key);
      else {
        if (type === 'expert' || type === 'template' || type === 'project') {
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
    // Demo imports remain local and never run a skill or unpack a ZIP.
    const skillFile = element('input', '');
    skillFile.type = 'file';
    skillFile.accept = '.md,.zip';
    skillFile.hidden = true;
    skillFile.onchange = async () => {
      const file = skillFile.files[0];
      skillFile.value = '';
      if (!file) return;
      const zip = /\.zip$/i.test(file.name);
      if (!zip && !/^skill\.md$/i.test(file.name)) return notify('请选择 SKILL.md 或 ZIP 文件');
      if (!file.size || file.size > (zip ? 20 : 1) * 1024 ** 2) return notify('文件不能为空，SKILL.md 最大 1 MiB，ZIP 最大 20 MiB');
      try {
        const text = zip ? '' : await file.text();
        const title = text.match(/^name:\s*([^\r\n]+)/m)?.[1]?.trim() || text.match(/^# +(.+)/m)?.[1] || file.name;
        const skill = { id: 'local-' + title, title, description: '本地技能预览', file };
        const index = skills.findIndex(item => item.id === skill.id);
        if (index === -1) skills.unshift(skill);
        else skills[index] = skill;
        document.dispatchEvent(new Event('composer-skill-change'));
        notify('已添加到本页技能列表，仅供预览');
      } catch { notify('无法读取技能文件'); }
    };
    function fill(box, type, items, query) {
      const pinned = pins[type];
      let favoritesOnly = false;
      let favorites;
      if (type === 'template') {
        try { favorites = JSON.parse(localStorage.getItem('desktop-inspire-favorites')); } catch {}
        if (!Array.isArray(favorites)) favorites = templates.filter(item => item.favorited).map(item => item.id);
      }
      const list = element('div', 'cw-list');
      function filter(value) {
        list.replaceChildren();
        const q = value.trim().toLowerCase();
        const ordered = pinned
          ? [...items].sort((a, b) => Number(pinned.has(b.id)) - Number(pinned.has(a.id)))
          : items;
        for (const item of ordered) {
          if (favoritesOnly && !favorites.includes(item.id)) continue;
          const title = item.title || item.name;
          if (![title, item.alias, item.description, item.summary, item.tags].join(' ').toLowerCase().includes(q)) continue;
          const key = type + ':' + (item.id ?? title);
          if (type === 'connector') {
            const row = button('cw-row', '', () => enabled.set(item.id, !enabled.has(item.id)));
            row.dataset.connectorId = item.id;
            row.setAttribute('role', 'switch');
            row.setAttribute('aria-checked', String(enabled.has(item.id)));
            row.title = item.description;
            row.append(resourceIcon(type, item), element('span', '', title), element('span', 'cw-switch'));
            list.append(row);
            continue;
          }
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
          if (['expert', 'skill'].includes(type)) row.append(resourceIcon(type, item));
          row.append(element('span', '', title));
          row.title = item.description || item.summary || title;
          if (pinned && query === undefined) {
            const line = element('div', 'cw-pinnable');
            const active = pinned.has(item.id);
            const pin = button('cw-pin', '', event => {
              event.stopPropagation();
              if (active) pinned.delete(item.id);
              else pinned.add(item.id);
              try { localStorage.setItem(pinKeys[type], JSON.stringify([...pinned])); } catch { /* In-memory only. */ }
              document.dispatchEvent(new Event('composer-' + type + '-change'));
            });
            pin.append(icon(active ? 'quxiaozhiding' : 'zhiding'));
            pin.setAttribute('aria-pressed', String(active));
            pin.title = active ? '取消置顶' : '置顶';
            pin.setAttribute('aria-label', pin.title + title);
            line.append(row, pin);
            list.append(line);
          } else list.append(row);
        }
        if (!list.childElementCount) list.append(element('div', 'cw-empty',
          favoritesOnly && !favorites.length ? '暂无收藏' : '未找到相关内容'));
        list.scrollTop = 0;
      }
      box.replaceChildren();
      if (query === undefined) {
        const input = document.createElement('mai-search');
        input.placeholder = type === 'template' ? '搜索灵感' : '搜索' + labels[type];
        if (type === 'template') {
          const tabs = element('div', 'cw-template-tabs');
          for (const label of ['模板', '收藏']) {
            const tab = button('cw-tab', label, () => {
              favoritesOnly = label === '收藏';
              for (const child of tabs.children) child.setAttribute('aria-pressed', String(child === tab));
              filter(input.value);
            });
            tab.setAttribute('aria-pressed', String(label === '模板'));
            tabs.append(tab);
          }
          box.append(tabs);
        }
        input.setAttribute('aria-label', input.placeholder);
        input.oninput = () => filter(input.value);
        if (pinned) document.addEventListener('composer-' + type + '-change', input.oninput);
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
        box.append(element('hr', 'cw-divider'));
        if (type === 'skill') {
          const add = button('cw-more', '从本地添加技能', () => {
            close();
            skillFile.click();
          });
          add.prepend(icon('shangchuan1'));
          box.append(add);
        }
        const label = type === 'expert' ? '召唤更多专家' : '管理' + labels[type];
        box.append(marketLink(tab, label, type === 'skill' ? 'shezhi1' : 'jiantouyoushangxiao'));
      }
    }
    // The glass shell and chat dock create stacking contexts. Keep the whole
    // flyout in the top layer and leave space for the second column.
    menu.popover = 'manual';
    new MutationObserver(() => {
      if (menu.hidden) {
        hideHint();
        if (menu.matches(':popover-open')) menu.hidePopover();
        return;
      }
      menu.showPopover();
      const anchor = plus.getBoundingClientRect();
      const width = menu.offsetWidth;
      const side = Math.min(320, innerWidth - width - 16);
      const bottom = Math.max(menu.offsetHeight + 8, Math.min(innerHeight - 8, anchor.top - 8));
      menu.style.left = Math.max(8, Math.min(anchor.left, innerWidth - width - side - 8)) + 'px';
      menu.style.top = bottom - menu.offsetHeight + 'px';
      menu.style.setProperty('--cw-side', side + 'px');
    }).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
    for (const sub of menu.querySelectorAll('[data-sub]')) {
      const type = sub.dataset.sub;
      if (type === 'tools') fillTools(sub);
      else if (sources[type]) fill(sub, type, sources[type]);
      const trigger = menu.querySelector('[data-plus="' + type + '"]');
      const align = () => {
        const bounds = menu.getBoundingClientRect();
        const top = trigger.getBoundingClientRect().top;
        sub.style.top = Math.max(12, Math.min(top, innerHeight - sub.offsetHeight - 12)) - bounds.top - 1 + 'px';
      };
      new ResizeObserver(() => { if (!sub.hidden) align(); }).observe(sub);
    }
    function open(type, anchor, items = sources[type], query) {
      popup.classList.remove('cw-project-menu');
      popup.classList.toggle('cw-connector-menu', type === 'connector');
      fill(popup, type, items, query);
      if (!popup.matches(':popover-open')) popup.showPopover();
      const search = popup.querySelector('mai-search');
      const position = () => {
        if (!popup.matches(':popover-open') || (search && !popup.contains(search))) return;
        const rect = anchor.getBoundingClientRect();
        const above = rect.top > innerHeight - rect.bottom || (type === 'connector' && rect.top >= popup.offsetHeight + 16);
        const space = above ? rect.top : innerHeight - rect.bottom;
        popup.style.left = Math.max(8, Math.min(rect.left, innerWidth - popup.offsetWidth - 8)) + 'px';
        popup.style.maxHeight = Math.max(100, space - 16) + 'px';
        popup.style.top = (above ? rect.top - popup.offsetHeight - 8 : rect.bottom + 8) + 'px';
      };
      if (search) {
        search.updateComplete.then(() => {
          position();
          search.focus({ preventScroll: true });
        });
        search.addEventListener('input', position);
      } else {
        position();
      }
    }
    host.addEventListener('plus-select', e => {
      const type = e.detail.key;
      if (type === 'upload') upload.click();
      if (type === 'template' || type === 'kb') open(type, plus);
    });
    document.addEventListener('pointerdown', e => {
      if (group.contains(e.target) && group.getAttribute('aria-expanded') === 'true') return;
      if (popup.classList.contains('cw-project-menu') && projectName.parentElement?.contains(e.target)) return;
      if (!popup.contains(e.target) && popup.matches(':popover-open')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') hideHint();
      if (!popup.matches(':popover-open')) return;
      const projectsOpen = popup.classList.contains('cw-project-menu');
      if (e.key === 'Escape') {
        close();
        (projectsOpen ? projectName.parentElement : popup.classList.contains('cw-connector-menu') && !group.hidden ? group : field).focus();
      } else if (projectsOpen && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        const options = Array.from(popup.querySelectorAll('button'));
        const offset = e.key === 'ArrowDown' ? 1 : -1;
        options[(options.indexOf(document.activeElement) + offset + options.length) % options.length].focus();
      }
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
      if (e.isComposing || e.keyCode === 229) return;
      if (home && e.key === 'Backspace' && !e.repeat && !field.selectionEnd && strip.lastElementChild?.classList.contains('cw-file')) {
        e.preventDefault();
        strip.lastElementChild.querySelector('.cw-remove').click();
        return;
      }
      if (!slash) return;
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
      const headlines = {
        "工作助手": "**MoreAI，**多一个你",
        "文档写作": "从一个**想法**，开始**撰写**",
        "数据分析": "从**数据**中，发现**趋势与线索**",
        "PPT 制作": "**一句话**，生成**完整**演示",
        "创意设计": "将**灵感**变成**出彩的设计**",
        "深度研究": "围绕一个**问题**，梳理**信息与依据**",
        "定时任务": "**约定**时间，**自动**执行",
      };
      const heading = host.closest('.home-stage')?.querySelector('.home-title');
      function syncHeading() {
        const tab = host.querySelector('.home-mode.is-on');
        if (!tab) return;
        const bar = tab.parentElement;
        const bounds = bar.getBoundingClientRect();
        const item = tab.getBoundingClientRect();
        if (item.left < bounds.left || item.right > bounds.right) {
          bar.scrollLeft += item.left - bounds.left - (bounds.width - item.width) / 2;
        }
        if (!heading || new URLSearchParams(location.search).has('project')) return;
        const active = modes[tab.dataset.modeKey] || tab.textContent.trim();
        if (heading.dataset.mode === active) return;
        heading.dataset.mode = active;
        const headline = headlines[active] || active;
        heading.replaceChildren(...headline.split('**').map((text, index) =>
          index % 2 ? element('strong', '', text) : text));
      }
      const stage = host.closest('.home-stage');
      function useCover(event) {
        const tile = event.target.closest('[data-template-id]');
        if (!tile || host.disabled) return;
        const item = templates.find(t => t.id === tile.dataset.templateId);
        if (item) select('template', item, 'template:' + item.id);
      }
      stage?.addEventListener('click', event => {
        if (event.target.closest('.tile')) useCover(event);
      });
      stage?.addEventListener('activate', useCover);
      const refreshHeading = () => host.updateComplete.then(syncHeading);
      host.addEventListener('mode-change', refreshHeading);
      document.addEventListener('mai-locale', refreshHeading);
      new ResizeObserver(syncHeading).observe(host.querySelector('.home-modes'));
      syncHeading();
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
      // The component gallery has no live sidebar. Use the same project fixtures
      // and session data, without mounting a second navigation tree.
      const sample = document.createElement('template');
      sample.innerHTML = window.MoreAIPartialSources?.toolbar || '';
      const store = window.MoreAISidebar.projectStore(sample.content);
      const projects = () => store.items;
      document.addEventListener('sidebar-projects-changed', event => {
        store.items = event.detail;
        const key = Array.from(picked.keys()).find(k => k.startsWith('project:'));
        if (!key) return;
        const item = projects().find(p => key === 'project:' + p.id);
        if (item) picked.set(key, item);
        else picked.delete(key);
        render();
      });
      const project = button('cw-project', '', () => {
        if (popup.matches(':popover-open') && popup.classList.contains('cw-project-menu')) return close();
        close();
        popup.replaceChildren();
        popup.classList.remove('cw-connector-menu');
        popup.classList.add('cw-project-menu');
        const selected = Array.from(picked.keys()).find(key => key.startsWith('project:'));
        for (const item of [null, ...projects()]) {
          const key = item ? 'project:' + item.id : undefined;
          const row = button('cw-row', '', () => select('project', item, key));
          row.title = item?.title || '默认';
          row.append(element('span', '', row.title));
          row.setAttribute('aria-pressed', String(key === selected));
          popup.append(row);
        }
        const create = button('cw-more', '新建项目', () => {
          close();
          const sidebar = document.querySelector('.sidebar[data-sidebar-ready]');
          if (sidebar) {
            sidebar.dispatchEvent(new CustomEvent('sidebar-create-project', {
              detail: item => select('project', item, 'project:' + item.id)
            }));
            return;
          }
          window.MoreAISidebar.projectDialog('create', null, (title, description) => {
            const item = { id: crypto.randomUUID(), title, description };
            store.items.unshift(item);
            store.save();
            select('project', item, 'project:' + item.id);
          });
        });
        create.prepend(icon('jia'));
        popup.append(element('hr', 'cw-divider'), create);
        project.setAttribute('aria-expanded', 'true');
        popup.showPopover();
        const rect = project.getBoundingClientRect();
        const above = rect.top >= popup.offsetHeight + 20 || rect.top > innerHeight - rect.bottom;
        const space = above ? rect.top : innerHeight - rect.bottom;
        popup.style.maxHeight = 'min(320px, 42vh, ' + (space - 20) + 'px)';
        popup.style.left = Math.max(12, rect.right - popup.offsetWidth) + 'px';
        popup.style.top = (above ? rect.top - popup.offsetHeight - 8 : rect.bottom + 8) + 'px';
        popup.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
      });
      projectName.textContent = '选择项目';
      project.title = '选择项目';
      project.setAttribute('aria-expanded', 'false');
      project.innerHTML = '<svg class="cw-folder" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true"><path d="M1.5 4a1 1 0 0 1 1-1H6l1.5 1.5h6a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1Z"/></svg>';
      project.append(projectName);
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
        if (item) {
          if (heading) heading.textContent = item.title;
          select('project', item, 'project:' + item.id);
        }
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
      detail.tools = tools.map(tool => tool.name).filter(name => !disabledTools.has(name));
      detail.connectors = enabled.list();
      detail.files = Array.from(files.values());
      detail.projectId = Array.from(picked.keys()).find(key => key.startsWith('project:'))?.slice(8);
      detail.resources = Array.from(picked.values());
      detail.message = [...detail.resources.map(r => r.title || r.name), ...files.keys(), detail.value].filter(Boolean).join('\n');
      files.clear();
      briefFile = null;
      const project = picked.get('project:' + detail.projectId);
      picked.clear();
      if (project) picked.set('project:' + detail.projectId, project);
      previousMode = null;
      render();
    }, true);
  }

  document.querySelectorAll(selector).forEach(host => host.updateComplete.then(() => attach(host)));
})();
