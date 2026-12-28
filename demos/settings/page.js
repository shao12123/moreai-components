(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const toast = (text) => $('#feedback').show(text);
  const save = (key, value) => {
    try {
      localStorage.setItem('gallery.settings.' + key, JSON.stringify(value));
    } catch {
      toast('无法保存本地偏好');
    }
  };
  const get = (key, fallback) => {
    try {
      return JSON.parse(localStorage.getItem('gallery.settings.' + key)) ?? fallback;
    } catch {
      return fallback;
    }
  };
  function syncName(name) {
    all('.sidebar-user-meta b,.user-menu-name').forEach((el) => (el.textContent = name));
  }
  const system = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme(value) {
    const dark = value === '深色模式' || (value === '跟随系统' && system.matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    all('[data-menu-value]').forEach((el) => {
      if (!/模式|跟随系统/.test(el.dataset.menuValue)) return;
      el.classList.toggle('is-on', el.dataset.menuValue === value);
      if (el.dataset.menuValue === value)
        el.closest('[data-user-submenu]').querySelector('[data-menu-label]').textContent = value;
    });
  }
  window.addEventListener('load', () => {
    const sidebar = $('[data-sidebar]');
    const current = () => {
      try {
        return get('appearance', localStorage.getItem('moreai-theme') === 'dark' ? '深色模式' : '浅色模式');
      } catch {
        return '浅色模式';
      }
    };
    applyTheme(current());
    system.onchange = () => applyTheme(current());
    syncName($('#nickname').textContent);
    if (!sidebar) return;
    all('.sidebar .is-active').forEach((b) => b.classList.remove('is-active'));
    sidebar.addEventListener(
      'click',
      (event) => {
        const b = event.target.closest('button');
        if (!b || b.closest('nav') || b.matches('[data-demo-action],[data-pricing-open],[data-pricing-buy]')) return;
        const label = b.textContent.trim();
        if (label === 'Chat') {
          location.href = '../assistant-home/index.html';
          return;
        }
        if (label === '系统设置') {
          location.hash = 'personalization';
          $('.app').classList.remove('mobile-open');
          return;
        }
        if (b.dataset.menuValue && /模式|跟随系统/.test(label)) {
          save('appearance', label);
          applyTheme(label);
          return;
        }
        if (
          !b.matches(
            '[data-sidebar-collapse],[data-sidebar-org],[data-nav-group-toggle],[data-user-menu-trigger],[data-collapsed-flyout]',
          )
        )
          toast('此功能请在 MoreAI 客户端中使用');
      },
      true,
    );
  });
  $('#mobile').onclick = () => $('.app').classList.add('mobile-open');
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.sidebar,#mobile')) $('.app')?.classList.remove('mobile-open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') $('.app')?.classList.remove('mobile-open');
  });
  let pressed = null;
  function backdrop(e) {
    if (!e.target.matches('dialog[open]')) return null;
    const r = e.target.getBoundingClientRect();
    return e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom
      ? e.target
      : null;
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      pressed = e.button === 0 ? backdrop(e) : null;
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      const d = pressed;
      pressed = null;
      if (d && backdrop(e) === d) (d.closest('mai-dialog') || d).close();
    },
    true,
  );
  const paths = {
    user: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    box: 'M12 2 7 4.5V10l5 2.5 5-2.5V4.5zM7 4.5 12 7l5-2.5M12 7v5.5M7 10l-5 2.5V18l5 3 5-3v-5.5M2 12.5 7 15l5-2.5M7 15v6m10-11 5 2.5V18l-5 3-5-3m0-5.5 5 2.5 5-2.5M17 15v6',
    edit: 'm16 4 4 4M3 21l5-1L21 7a2.8 2.8 0 0 0-4-4L4 16z',
    ok: 'm4 12 5 5L20 6',
    close: 'm6 6 12 12M6 18 18 6',
    copy: 'M9 9h12v12H9zM5 15H3V3h12v2',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    search: 'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2 6 6 6',
  };
  function icon(name) {
    const n = name === 'edit' ? 14 : 16;
    return (
      '<svg width="' +
      n +
      '" height="' +
      n +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
      paths[name] +
      '"/></svg>'
    );
  }
  all('[data-icon]').forEach((el) => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));
  function showPanel(hash) {
    const target =
      hash === '#account' ? 'account' : hash === '#modelProvider' ? 'modelProvider' : 'personalization';
    all('[data-tab]').forEach((b) => {
      const active = b.dataset.tab === target;
      b.className =
        'flex w-full items-center gap-2.5 px-4 py-2 text-sm transition-colors ' +
        (active
          ? 'bg-accent text-accent-foreground font-medium'
          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground');
      b.setAttribute('aria-current', active ? 'page' : 'false');
      $('#' + b.dataset.tab).hidden = !active;
      b.onclick = () => (location.hash = b.dataset.tab);
    });
  }
  window.addEventListener('hashchange', () => {
    all('dialog[open]')
      .reverse()
      .forEach((d) => (d.closest('mai-dialog') || d).close());
    showPanel(location.hash);
  });
  showPanel(location.hash);
  function rename(name) {
    $('#nickname').textContent = name;
    syncName(name);
  }
  rename(get('name', 'Tourists'));
  const field = $('#editor input');
  $('#edit').onclick = () => {
    $('#edit').hidden = true;
    $('#editor').hidden = false;
    field.value = $('#nickname').textContent;
    field.select();
  };
  $('#cancel').onclick = () => {
    $('#editor').hidden = true;
    $('#edit').hidden = false;
  };
  field.onkeydown = (e) => {
    if (e.key === 'Escape') $('#cancel').click();
  };
  $('#editor').onsubmit = (e) => {
    e.preventDefault();
    const name = field.value.trim();
    if (!name) return toast('用户名不能为空');
    save('name', name);
    rename(name);
    $('#cancel').click();
    toast('用户名已更新');
  };
  $('#avatar').onclick = () => $('#photo').click();
  $('#photo').onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type) || f.size > 5242880)
      return toast('请选择 5 MB 以内的 JPG、PNG、GIF 或 WebP 图片');
    const img = new Image();
    img.src = URL.createObjectURL(f);
    img.onload = () => {
      img.className = $('#avatar img').className;
      $('#avatar img').replaceWith(img);
      URL.revokeObjectURL(img.src);
      toast('头像仅在本次预览生效');
    };
    img.onerror = () => toast('图片无法读取');
  };
  $('#copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('#uid').textContent);
      $('#copy').innerHTML = icon('ok');
      setTimeout(() => ($('#copy').innerHTML = icon('copy')), 1600);
    } catch {
      getSelection().selectAllChildren($('#uid'));
      toast('已选中账号 ID，请手动复制');
    }
  };
  $('#settingsModal .modalClose').onclick = () => $('#settingsModal').close();
  function modal(title, text, action, confirm) {
    const d = $('#settingsModal');
    d.dataset.kind = title.includes('模型') ? 'model' : 'account';
    $('#settingsTitle').textContent = title;
    $('#description').textContent = text;
    $('button[value=yes]').textContent = action;
    d.returnValue = '';
    d.onclose = () => {
      if (d.returnValue === 'yes') confirm();
    };
    d.showModal();
  }
  $('#logout').onclick = () => toast('仅预览，不会退出实际账号');
  $('#leave').onclick = () =>
    modal('确认退出组织', '退出后将无法访问当前组织内的项目与数据。', '退出组织', () =>
      toast('本地预览，未退出组织'),
    );
  $('#remove').onclick = () =>
    modal('确认注销账户', '注销后账户数据将被永久删除且无法恢复，确定要继续吗？', '注销', () =>
      toast('本地预览，未注销账户'),
    );
  const types = ['LLM', 'Embedding', 'VLM', 'ASR', 'Rerank', 'TTS', 'MODERATION'];
  const providers = [
    [
      'OpenAI',
      'openai',
      'GPT-4o',
      'text-embedding-3-small',
      'GPT-4o',
      'Whisper',
      '',
      'TTS-1',
      'omni-moderation',
    ],
    ['DeepSeek', 'deepseek', 'DeepSeek Chat'],
    ['Tongyi-Qianwen', 'tongyi-qianwen', 'Qwen Plus', 'text-embedding-v3', 'Qwen VL', '', 'gte-rerank'],
    ['ZHIPU-AI', 'zhipu', 'GLM-4', 'Embedding-3', 'GLM-4V'],
    ['Anthropic', 'anthropic', 'Claude Sonnet', '', 'Claude Sonnet'],
    ['Moonshot', 'moonshot', 'Kimi'],
    ['Ollama', 'ollama', 'Llama 3', 'nomic-embed-text'],
    ['Cohere', 'cohere', 'Command R', 'Embed', '', '', 'Rerank'],
    ['Jina', 'jina', '', 'jina-embeddings', '', '', 'jina-reranker'],
    ['Mistral', 'mistral', 'Mistral Large', 'Mistral Embed'],
  ];
  let added = get('webModels', []),
    filter = '全部';
  const tags = (p) => types.filter((t, i) => p[i + 2]);
  function list() {
    $('#filters').replaceChildren();
    for (const tag of ['全部', 'LLM', 'Embedding', 'Rerank', 'TTS', 'ASR', 'VLM', 'MODERATION']) {
      const b = document.createElement('button');
      b.textContent = tag;
      b.className =
        'inline-flex h-6 items-center rounded-md px-2 text-xs transition-colors ' +
        (filter === tag
          ? 'bg-foreground text-background font-medium'
          : 'bg-muted text-muted-foreground hover:text-foreground');
      b.onclick = () => {
        filter = tag;
        list();
      };
      $('#filters').append(b);
    }
    $('#providers').replaceChildren();
    $('#configured').replaceChildren();
    providers.forEach((p) => {
      const [name, id] = p,
        active = added.includes(name);
      if (
        !active &&
        (!name.toLowerCase().includes($('#query').value.toLowerCase().trim()) ||
          (filter !== '全部' && !tags(p).includes(filter)))
      )
        return;
      const b = document.createElement('button');
      b.className =
        'border-border hover:bg-muted/50 group flex w-full flex-col gap-2.5 rounded-lg border text-left transition-colors ' +
        (active ? 'px-4 py-3' : 'p-3');
      b.innerHTML =
        '<div class="flex items-center gap-3 w-full"><svg width="32" height="32" class="shrink-0 rounded-md"><use href="providers.svg#icon-' +
        id +
        '"/></svg><span class="min-w-0 flex-1 truncate text-sm font-medium">' +
        name +
        '</span><span class="bg-foreground text-background hidden h-6 items-center rounded-md px-2 text-xs group-hover:inline-flex">' +
        (active ? '移除' : '+ 添加模型') +
        '</span></div><div class="flex flex-wrap gap-1">' +
        tags(p)
          .map(
            (t) =>
              '<span class="bg-muted text-muted-foreground inline-flex h-5 items-center rounded-md px-1.5 text-[11px]">' +
              t +
              '</span>',
          )
          .join('') +
        '</div>';
      b.onclick = () => {
        modal(
          (active ? '移除模型' : '配置模型') + ' · ' + name,
          active ? '移除本地示例配置？' : '',
          active ? '移除' : '保存',
          () => {
            added = active ? added.filter((x) => x !== name) : [...added, name];
            save('webModels', added);
            list();
            defaults();
          },
        );
        if (!active)
          $('#description').innerHTML =
            '<label>API Key *<input class="w-full my-2" readonly type="password" placeholder="sk-..."></label><label>Base URL（可选）<input class="w-full my-2" readonly placeholder="使用默认地址"></label><p class="text-xs">本地预览使用示例配置，无需输入密钥。</p>';
      };
      $(active ? '#configured' : '#providers').append(b);
    });
    if (!$('#providers').children.length)
      $('#providers').innerHTML =
        '<p class="text-muted-foreground py-8 text-center text-sm">没有匹配的厂商</p>';
    if (!added.length)
      $('#configured').innerHTML =
        '<p class="text-muted-foreground text-sm">尚未添加厂商。请从右侧可选模型中配置 API Key。</p>';
  }
  function defaults() {
    $('#defaults').replaceChildren();
    ['LLM（对话）', 'Embedding', 'VLM（视觉）', 'ASR（语音识别）', 'Rerank', 'TTS（语音合成）'].forEach(
      (kind, i) => {
        const l = document.createElement('label');
        l.className = 'flex items-center gap-3';
        l.innerHTML =
          '<span class="text-muted-foreground shrink-0 text-sm" style="width:7.5rem">' + kind + '</span>';
        const s = document.createElement('select');
        s.className = 'model-select';
        s.innerHTML =
          '<button type="button"><selectedcontent></selectedcontent><svg aria-hidden="true" class="text-icon-tertiary size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg></button>';
        s.add(new Option('系统默认'));
        providers
          .filter((p) => added.includes(p[0]) && p[i + 2])
          .forEach((p) => s.add(new Option(p[i + 2] + ' / ' + p[0])));
        s.value = get('web' + kind, '系统默认');
        if (s.selectedIndex < 0) {
          s.selectedIndex = 0;
          save('web' + kind, s.value);
        }
        s.onchange = () => save('web' + kind, s.value);
        l.append(s);
        $('#defaults').append(l);
      },
    );
  }
  $('#query').oninput = list;
  list();
  defaults();

  {
    const key = 'gallery.settings.personalization.v1';
    const toast = (message) =>
      requestAnimationFrame(() => {
        const active = all('mai-dialog.pm')
          .filter((d) => d.open)
          .pop();
        const host = active?.querySelector('dialog[open]') || document.body;
        let notice = host.querySelector(':scope > mai-toast');
        if (!notice) {
          notice = document.createElement('mai-toast');
          notice.className = 'prefKit';
          host.append(notice);
        }
        notice.show(message);
      });
    const fields = {
      industry: [
        '行业',
        '科技与互联网',
        '制造业',
        '金融',
        '教育',
        '医疗健康',
        '消费与零售',
        '咨询与服务',
        '文化传媒',
        '建筑与地产',
      ],
      role: [
        '岗位 / 职能',
        '产品',
        '设计',
        '研发',
        '市场',
        '销售',
        '运营',
        '人力资源',
        '财务',
        '管理',
        '教学',
      ],
    };
    const examples = () => {
      const item = (id, text, type, source, scope, days, task, project = '', pid = '') => ({
        id,
        text,
        type,
        source,
        scope,
        last: Date.now() - days * 86400000,
        task,
        project,
        pid,
        paused: false,
      });
      return {
        memoryUpdated: Date.now() - 7200000,
        enabled: false,
        sources: { 'AI 对话': true, 任务: false, 日历: false },
        items: [
          item(1, '汇报时先给结论，再列出关键数据和建议。', '表达偏好', 'AI 对话', '用户', 1, '季度经营复盘'),
          item(
            2,
            '经营复盘 PPT 保持在 8 页左右，每页只讲一个重点。',
            '页序与结构',
            'AI 对话',
            '任务 · 经营复盘 PPT',
            1,
            '季度经营复盘',
          ),
          item(
            3,
            '产品介绍页使用品牌蓝，搭配白色背景。',
            '品牌规范',
            'AI 对话',
            '项目',
            5,
            '新品发布提案',
            '新品发布',
            'launch-01',
          ),
          item(
            4,
            '不使用立体饼图，优先用横向条形图比较数据。',
            '图表偏好',
            'AI 对话',
            '任务 · 分析报告',
            7,
            '市场调研报告',
          ),
          item(
            5,
            '将试用客户统一称为「体验用户」。',
            '项目术语',
            'AI 对话',
            '项目',
            12,
            '用户访谈摘要',
            '用户研究',
            'research-02',
          ),
          item(6, '标题使用简短的陈述句。', '表达偏好', 'AI 对话', '用户', 370, '年度工作总结'),
        ],
      };
    };
    let state,
      failed = false;
    const fmt = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
    const expired = (m) => {
      if (!m.last) return false;
      const date = new Date(m.last);
      date.setFullYear(date.getFullYear() + 1);
      return Date.now() >= date.getTime();
    };
    const date = (m) => (m.last ? fmt.format(m.last) : '尚未使用');
    function error() {
      failed = true;
      state = null;
      all('.pm').forEach((d) => d.close());
      $('#prefBody').hidden = true;
      $('#prefError').hidden = false;
      $('#master').setAttribute('aria-checked', 'false');
    }
    // Only explicit preferences persist. The sample memories belong to this page instance.
    const isProfile = (m) => Object.hasOwn(fields, m.id);
    let savedProfile = [],
      previousItems = '';
    function loadPrefs() {
      try {
        const value = localStorage.getItem(key);
        const fresh = examples(),
          settings = value === null ? fresh : JSON.parse(value);
        if (typeof settings.enabled !== 'boolean' || !Array.isArray(settings.items) || !settings.sources)
          throw Error();
        savedProfile = settings.items.filter(isProfile).map((m) => ({ ...m }));
        const base = state || fresh;
        state = {
          ...base,
          enabled: settings.enabled,
          sources: settings.sources,
          items: [...base.items.filter((m) => !isProfile(m)), ...savedProfile.map((m) => ({ ...m }))],
        };
        previousItems = JSON.stringify(state.items);
        failed = false;
        $('#prefBody').hidden = false;
        $('#prefError').hidden = true;
        render();
      } catch {
        error();
      }
    }
    function commit(profileId) {
      if (failed) return false;
      const current = JSON.stringify(state.items);
      if (previousItems !== current) state.memoryUpdated = Date.now();
      previousItems = current;
      if (profileId) {
        const entry = state.items.find((m) => m.id === profileId);
        savedProfile = savedProfile.filter((m) => m.id !== profileId);
        if (entry) savedProfile.push({ ...entry });
      }
      try {
        const prefs = JSON.stringify({ enabled: state.enabled, sources: state.sources, items: savedProfile });
        if (localStorage.getItem(key) !== prefs) localStorage.setItem(key, prefs);
        render();
        return true;
      } catch {
        error();
        return false;
      }
    }
    function render() {
      const { enabled, items, sources } = state;
      $('#master').setAttribute('aria-checked', String(enabled));
      $('#profileHint').hidden = enabled;
      $('#sourceOff').hidden = enabled;
      $('#sourceOn').hidden = !enabled;
      $('#summary').textContent = enabled
        ? '开启后，MoreAI 在相关任务中可用已保存的偏好与项目规范，减少重复说明。'
        : '关闭后不生成、不使用记忆；已有记忆保留，可随时管理或删除。';
      all('[data-src]').forEach((b) => {
        b.disabled = !enabled;
        b.setAttribute('aria-checked', String(sources[b.dataset.src]));
      });
      for (const id in fields) {
        const m = items.find((m) => m.id === id);
        const sel = $('#' + id),
          value = m?.value || '',
          custom = value && !fields[id].slice(1).includes(value);
        sel.querySelector('[data-custom-value]')?.remove();
        if (custom) {
          const option = new Option(value, value);
          option.dataset.customValue = '';
          sel.insertBefore(option, sel.options[1]);
        }
        sel.lastElementChild.textContent = '自定义';
        sel.value = value;
        sel.title = value;
        sel.disabled = !enabled && !m;
      }
    }
    $('#retry').onclick = loadPrefs;
    $('#master').onclick = () => {
      state.enabled = !state.enabled;
      commit();
    };
    all('[data-src]').forEach(
      (b) =>
        (b.onclick = () => {
          if (state.enabled) {
            const s = b.dataset.src;
            state.sources[s] = !state.sources[s];
            commit();
          }
        }),
    );
    for (const [id, [label, ...options]] of Object.entries(fields)) {
      const sel = $('#' + id);
      sel.add(new Option('默认', ''));
      options.forEach((v) => sel.add(new Option(v, v)));
      const custom = new Option('自定义', '');
      sel.add(custom);
      function apply(value) {
        const old = state.items.find((m) => m.id === id);
        if (!state.enabled && !old) {
          render();
          return false;
        }
        state.items = state.items.filter((m) => m.id !== id);
        if (value)
          state.items.push({
            id,
            type: '行业与岗位',
            value,
            scope: '用户',
            source: '设置页',
            text:
              id === 'industry'
                ? '优先使用「' + value + '」领域的术语和案例。'
                : '按「' + value + '」职能调整页序和信息密度。',
            paused: !!old?.paused,
          });
        if (!commit(id)) return false;
        toast(value ? (state.enabled ? '偏好已保存' : '已保存设置，开启个性化后生效') : '已清除' + label);
        return true;
      }
      sel.onchange = () => {
        if (sel.selectedOptions[0] !== custom) {
          apply(sel.value);
          return;
        }
        const previous = state.items.find((m) => m.id === id)?.value || '';
        sel.value = previous;
        const d = popup('自定义' + label),
          input = el('mai-input', '');
        d.classList.add('compactPreference');
        input.placeholder = id === 'industry' ? '请输入行业，例如新能源' : '请输入岗位或职能，例如交互设计师';
        input.value = options.includes(previous) ? '' : previous;
        d.append(input);
        const save = footer(d, '保存', () => {
          const value = input.value.trim();
          if (value && apply(value)) d.close();
        });
        input.oninput = () => {
          save.disabled = !input.value.trim();
        };
        input.oninput();
        input.updateComplete.then(() => {
          const field = input.querySelector('input');
          field.ariaLabel = label;
          field.autocomplete = 'off';
          field.focus();
          field.select();
          field.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
              e.preventDefault();
              save.click();
            }
          };
        });
      };
    }
    function el(tag, text, cls = '') {
      const node = document.createElement(tag);
      node.className = cls;
      node.textContent = text;
      return node;
    }
    function button(text, fn, cls = 'btn btn-ghost') {
      const b = el('button', text, cls);
      b.type = 'button';
      b.onclick = fn;
      return b;
    }
    function popup(title, large = false) {
      const d = el('mai-dialog', '', 'pm prefKit');
      d.heading = title;
      d.size = 'lg';
      d.addEventListener('open-change', (e) => {
        if (!e.detail.open)
          requestAnimationFrame(() => {
            if (!d.open) d.remove();
          });
      });
      d.addEventListener('submit', (e) => e.preventDefault());
      document.body.append(d);
      d.show();
      return d;
    }
    function footer(d, label, fn, cls = 'btn btn-primary') {
      const cancelStyle = d.classList.contains('compactPreference') ? 'btn btn-ghost' : 'btn btn-outline';
      const cancel = button('取消', () => d.close(), cancelStyle),
        ok = button(label, fn, cls);
      cancel.slot = ok.slot = 'actions';
      d.append(cancel, ok);
      return ok;
    }
    function removeItems(items, allItems = false, done = () => {}, groupName = '') {
      allItems = allItems || items.length === state.items.length;
      const ids = new Set(items.map((m) => m.id)),
        d = popup(allItems ? '删除全部记忆' : '删除记忆');
      d.classList.add('memoryDelete', 'compactPreference');
      d.danger = true;
      d.noClose = true;
      d.append(
        el(
          'p',
          allItems
            ? '确认清空当前预览中的全部记忆？刷新页面后，将恢复示例记忆和已保存的行业、岗位偏好。'
            : '确定删除' +
                (groupName ? '「' + groupName + '」中的全部' : '所选的') +
                ' ' +
                ids.size +
                ' 条记忆吗？刷新页面后将恢复。',
        ),
      );
      footer(
        d,
        '确认删除',
        () => {
          state.items = state.items.filter((m) => !ids.has(m.id));
          if (commit()) {
            d.close();
            done();
            toast('已删除 ' + ids.size + ' 条本地记忆');
          }
        },
        'btn btn-danger',
      );
    }
    function memoryRange(m) {
      const range = m.pid ? m.project + '项目' : m.scope === '用户' ? '全局通用' : m.scope.split(' · ').pop();
      return range;
    }
    function memoryFacts(m) {
      const range = memoryRange(m);
      const facts = el('dl', '', 'memoryFacts');
      for (const [label, value] of [
        ['来源', m.source],
        ['适用范围', range],
        ['最近使用', date(m)],
      ]) {
        const entry = el('div', '');
        entry.append(el('dt', label), el('dd', value));
        facts.append(entry);
      }
      return facts;
    }
    function editMemory(m, refresh) {
      const d = popup('修改记忆'),
        area = el('mai-textarea', '');
      area.value = m.text;
      area.rows = 4;
      d.append(area, memoryFacts(m));
      const ok = footer(d, '保存', () => {
        if (!area.value.trim()) return;
        m.text = area.value.trim();
        if (commit()) {
          d.close();
          refresh();
        }
      });
      area.oninput = () => (ok.disabled = !area.value.trim());
      area.updateComplete.then(() => {
        const field = area.querySelector('textarea');
        field.maxLength = 500;
        field.ariaLabel = '记忆内容';
        field.focus();
      });
    }
    $('#manage').onclick = () => openMemory(false);
    function openMemory(startInList) {
      const d = popup('记忆摘要', true);
      d.classList.add('memoryManager');
      const list = el('div', '', 'memoryList');
      list.tabIndex = 0;
      list.setAttribute('role', 'region');
      list.ariaLabel = '记忆列表';
      const bulk = button('批量删除', openBulk, 'btn btn-danger-ghost');
      const footer = el('div', '', 'memoryFooter');
      footer.append(bulk);
      let menu = null,
        trigger = null;
      const search = el('mai-search', '', 'memorySearch');
      search.placeholder = '搜索记忆';
      search.oninput = () => {
        list.scrollTop = 0;
        refresh();
      };
      const summary = el('div', '', 'summaryReading');
      summary.tabIndex = 0;
      summary.ariaLabel = '记忆摘要';
      summary.setAttribute('role', 'region');
      const stamp = el('span', '', 'summaryStamp');
      const erase = button(
        '',
        () =>
          removeItems(state.items, true, () => {
            refresh();
            summary.focus();
          }),
        'btn btn-danger-ghost summaryDelete',
      );
      erase.innerHTML = '<mai-icon name="shanchu2" size="md" aria-hidden="true"></mai-icon>';
      erase.title = '删除全部记忆';
      erase.ariaLabel = '删除全部记忆';
      const back = button('', () => switchMode(false), 'summaryIcon');
      back.ariaLabel = '返回记忆摘要';
      back.innerHTML =
        '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 5-7 7 7 7M4 12h16"/></svg>';
      let managing = startInList;
      const original = new Map(examples().items.map((m) => [m.id, m.text]));
      const descriptions = new Map([
        [1, '你习惯在汇报中先给出结论，再列出关键数据和建议。'],
        [2, '制作经营复盘 PPT 时，你偏好把篇幅控制在 8 页左右，每页只讲一个重点。'],
        [3, '在「新品发布」项目中，你希望产品介绍页使用品牌蓝，搭配白色背景。'],
        [4, '对比数据时，你更喜欢用横向条形图，避免使用立体饼图。'],
        [5, '在「用户研究」项目中，你习惯把试用客户统一称为「体验用户」。'],
      ]);
      function updatedLabel() {
        const time = state.memoryUpdated || Math.max(0, ...state.items.map((m) => m.last || 0));
        if (!time) return '';
        const minutes = Math.floor((Date.now() - time) / 60000);
        return minutes < 1
          ? '刚刚更新'
          : minutes < 60
            ? '更新于 ' + minutes + ' 分钟前'
            : minutes < 1440
              ? '更新于 ' + Math.floor(minutes / 60) + ' 小时前'
              : '更新于 ' + fmt.format(time);
      }
      function switchMode(value) {
        dismiss();
        managing = value;
        if (!value) search.value = '';
        refresh();
        if (value) {
          list.scrollTop = 0;
          search.focus();
        } else summary.focus();
      }
      function renderSummary() {
        const visibleItems = state.enabled ? state.items.filter((m) => !expired(m) && !m.paused) : [];
        const hasItems = visibleItems.length > 0;
        if (!hasItems) managing = false;
        d.classList.toggle('reading', !managing);
        hideChange();
        composer.hidden = managing || !hasItems;
        if (managing || !hasItems) setQuote(null);
        summary.hidden = managing;
        list.hidden = search.hidden = footer.hidden = !managing;
        erase.hidden = stamp.hidden = managing || !hasItems;
        back.hidden = !managing;
        d.heading = managing ? '记忆管理' : '记忆摘要';
        stamp.textContent = hasItems ? updatedLabel() : '';
        stamp.removeAttribute('title');
        if (state.memoryUpdated && hasItems)
          stamp.title = new Date(state.memoryUpdated).toLocaleString('zh-CN');
        if (managing) return;
        summary.replaceChildren();
        const sections = new Map();
        for (const m of visibleItems) {
          const topic = m.pid ? '项目规范与用语' : m.scope === '用户' ? '概览' : m.scope.split(' · ').pop();
          if (!sections.has(topic)) sections.set(topic, []);
          const saved = original.get(m.id) === m.text && descriptions.get(m.id);
          const content = saved || (m.pid ? '「' + m.project + '」项目：' : '') + m.text;
          const span = el('span', m.summaryEdited ? m.text : content);
          span.memory = m;
          sections.get(topic).push(span);
        }
        if (!sections.size) {
          const empty = el('div', '', 'summaryEmpty');
          empty.innerHTML =
            '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 2.5C9.63575 2.5 11.0878 3.28565 12 4.5C12.9122 3.28565 14.3643 2.5 16 2.5H21.5C22.0523 2.5 22.5 2.94772 22.5 3.5V18C22.5 18.5523 22.0523 19 21.5 19H15C13.8954 19 13 19.8954 13 21C13 21.5523 12.5523 22 12 22C11.4477 22 11 21.5523 11 21C11 19.8954 10.1046 19 9 19H2.5C1.94772 19 1.5 18.5523 1.5 18V3.5C1.5 2.94772 1.94772 2.5 2.5 2.5H8ZM3.5 17H9C9.72875 17 10.4116 17.1956 11 17.5361V7.5C11 5.84313 9.65687 4.5 8 4.5H3.5V17ZM16 4.5C14.3431 4.5 13 5.84313 13 7.5V17.5361C13.5884 17.1956 14.2712 17 15 17H20.5V4.5H16Z"/></svg>';
          empty.append(el('div', 'MoreAI 还不太了解你。随着对话增多，你会在这里看到它记住的内容。'));
          summary.append(empty);
          return;
        }
        const order = (title) => (title === '概览' ? 0 : title === '项目规范与用语' ? 2 : 1);
        for (const [title, lines] of [...sections].sort(([a], [b]) => order(a) - order(b))) {
          const section = el('section', '');
          const paragraph = el('p', '');
          paragraph.append(...lines);
          section.append(el('h3', title), paragraph);
          summary.append(section);
        }
      }
      const composer = el('mai-composer', '', 'summaryComposer');
      composer.variant = 'chat';
      const problem = el('div', '', 'summaryProblem');
      problem.setAttribute('role', 'status');
      const quote = el('div', '', 'summaryQuote'),
        quoted = el('span', '');
      const cancelQuote = button(
        '',
        () => {
          setQuote(null);
          focusEditor();
        },
        'summaryUnquote',
      );
      cancelQuote.ariaLabel = cancelQuote.title = '取消引用';
      cancelQuote.innerHTML = '<mai-icon name="guanbi-xiao" size="sm" aria-hidden="true"></mai-icon>';
      quote.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"><path d="M2 3v4a3 3 0 0 0 3 3h8m-3-3 3 3-3 3"/></svg>';
      quote.append(quoted, cancelQuote);
      composer.updateComplete.then(() => {
        const field = composer.querySelector('textarea');
        field.maxLength = 500;
        field.ariaLabel = '更新记忆摘要';
        field.before(quote);
      });
      let selectionParts = null,
        pending = null;
      function setQuote(parts) {
        selectionParts = parts;
        quote.hidden = !parts;
        quoted.textContent = quoted.title = parts?.map((p) => p.text).join('') || '';
        composer.placeholder = parts ? '进行更新' : '询问或更新';
        problem.hidden = true;
      }
      function focusEditor() {
        composer.querySelector('textarea')?.focus();
      }
      composer.addEventListener('input', () => (problem.hidden = true));
      composer.addEventListener('submit', (event) => {
        if (event.target === composer) submitUpdate();
      });
      composer.addEventListener('keydown', (event) => {
        if (event.isComposing || event.keyCode === 229) {
          event.stopPropagation();
        } else if (event.key === 'Escape' && selectionParts) {
          event.preventDefault();
          setQuote(null);
        }
      }, true);
      const change = button(
        '更新',
        () => {
          if (!pending) return;
          setQuote(pending);
          document.getSelection().removeAllRanges();
          hideChange();
          focusEditor();
        },
        'summaryChange',
      );
      change.onmousedown = (e) => e.preventDefault();
      function hideChange() {
        change.hidden = true;
        pending = null;
      }
      function showChange() {
        hideChange();
        const sel = document.getSelection();
        if (!d.open || managing || !sel.rangeCount || sel.isCollapsed) return;
        const range = sel.getRangeAt(0);
        if (!summary.contains(range.commonAncestorContainer)) return;
        const parts = [];
        for (const span of summary.querySelectorAll('p span')) {
          const node = span.firstChild;
          if (!node || !range.intersectsNode(node)) continue;
          const start = node === range.startContainer ? range.startOffset : 0;
          const end = node === range.endContainer ? range.endOffset : node.length;
          if (end > start) parts.push({ span, start, end, text: node.data.slice(start, end) });
        }
        if (!parts.length) return;
        // Anchor to the first visible selected text fragment, even when later lines wrap left.
        const bounds = summary.getBoundingClientRect();
        const fragment = document.createRange();
        let rect;
        for (const { span, start, end } of parts) {
          fragment.setStart(span.firstChild, start);
          fragment.setEnd(span.firstChild, end);
          rect = [...fragment.getClientRects()].find(
            (box) => box.width > 0 && box.bottom > bounds.top && box.top < bounds.bottom,
          );
          if (rect) break;
        }
        if (!rect) return;
        pending = parts;
        change.hidden = false;
        const parent = change.offsetParent;
        const origin = parent.getBoundingClientRect();
        const left = Math.max(bounds.left + 6, Math.min(bounds.right - change.offsetWidth - 6, rect.left));
        change.style.left = left - origin.left - parent.clientLeft + 'px';
        change.style.top = Math.max(bounds.top - 36, rect.top - change.offsetHeight - 5) - origin.top + 'px';
      }
      hideChange();
      setQuote(null);
      document.addEventListener('selectionchange', showChange);
      d.addEventListener('open-change', (e) => {
        if (!e.detail.open) document.removeEventListener('selectionchange', showChange);
      });
      summary.addEventListener('scroll', hideChange);
      function explain(message) {
        problem.hidden = false;
        problem.textContent = message;
        focusEditor();
      }
      function submitUpdate() {
        const request = composer.value.trim();
        if (!request) return;
        const spans = [...summary.querySelectorAll('p span')];
        const clean = (s) => s.trim().replace(/^[“「"](.+)[”」"]$/s, '$1');
        const command = request.replace(/^(?:请|帮我|麻烦|帮忙)+/, '').trim();
        const replace = command.match(
          /^(?:把|将)?(.+?)(?:修改为|更新为|替换成|替换为|改成|改为|换成)\s*[：:]?\s*(.+)$/s,
        );
        const remove = command.match(/^(?:删除|去掉|移除|忘记)\s*(.*)$/s);
        const add = command.match(/^(?:新增|添加|补充|记住|增加)(?:一条)?(?:记忆)?[：:\s]*(.+)$/s);
        // Match page counts like “8页” against “8 页” without changing surrounding spacing.
        function findText(text, target) {
          if (!target) return null;
          const escape = (char) => char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const pattern = [...target.replace(/\s/g, '')].map(escape).join('\\s*');
          const matches = [...text.matchAll(new RegExp(pattern, 'gu'))];
          return matches.length === 1 ? matches[0] : null;
        }
        const edits = new Map();
        const ambig = '请划选要修改的原文，点击「更新」后再发送。';
        if (selectionParts?.some((p) => !summary.contains(p.span))) {
          setQuote(null);
          return explain('摘要已变化，请重新划选。');
        }
        if (selectionParts) {
          let value = clean(
            command.replace(
              /^(?:把|将)?(?:这段文字|这段内容|这部分|这里|它|所选内容|选中内容)?(?:修改为|更新为|替换为|替换成|改为|改成|换成)[：:\s]*/,
              '',
            ),
          );
          if (remove && /^(?:这段文字|这段内容|这部分|这里|它|所选内容|选中内容|这条记忆)?$/.test(remove[1]))
            value = '';
          else if (replace && value === command) {
            const target = clean(replace[1]);
            const matches = selectionParts.filter((p) => findText(p.text, target));
            if (matches.length !== 1) return explain('在引用中找不到唯一匹配的文字，请直接输入替换内容。');
            const part = matches[0],
              match = findText(part.text, target);
            const text = part.span.textContent,
              offset = part.start + match.index;
            edits.set(part.span, text.slice(0, offset) + clean(replace[2]) + text.slice(offset + match[0].length));
          } else if (remove) return explain('请只划选要删除的内容，再输入「删除」。');
          if (!edits.size)
            for (const { span, start, end } of selectionParts) {
              edits.set(span, span.textContent.slice(0, start) + value + span.textContent.slice(end));
              value = '';
            }
        } else if ((replace && !add) || remove) {
          const target = clean(remove ? remove[1] : replace[1]);
          const matches = spans.filter((s) => findText(s.textContent, target));
          if (!target || matches.length !== 1) return explain(ambig);
          const span = matches[0];
          const match = findText(span.textContent, target),
            text = span.textContent;
          edits.set(
            span,
            text.slice(0, match.index) +
              (remove ? '' : clean(replace[2])) +
              text.slice(match.index + match[0].length),
          );
        } else {
          if (!add && !/^(?:我|以后|今后|偏好|喜欢|希望|习惯|默认|优先|不要)/.test(command))
            return explain('试试「把品牌蓝改成深蓝」或「记住我喜欢简洁的标题」。');
          const text = (add ? add[1] : command).trim();
          if (!text) return;
          state.items.push({
            id: crypto.randomUUID(),
            text: /[。！？.!?]$/.test(text) ? text : text + '。',
            type: '表达偏好',
            scope: '用户',
            source: '设置页',
            paused: false,
            last: Date.now(),
          });
        }
        if ([...edits.keys()].some((s) => isProfile(s.memory))) return explain('行业与岗位请在个性化设置中修改。');
        if (edits.size && [...edits].every(([s, t]) => s.textContent === t))
          return explain('内容没有变化，请输入新的内容。');
        for (const [span, text] of edits) {
          const m = span.memory;
          if (!text.trim()) {
            state.items = state.items.filter((item) => item !== m);
            continue;
          }
          m.text = text.trim();
          m.summaryEdited = true;
        }
        if (!commit()) return;
        composer.value = '';

        setQuote(null);
        refresh();
        focusEditor();
        toast('记忆摘要已更新');
      }
      d.append(summary, problem, composer, change, search, list, footer);
      d.updateComplete.then(() => {
        const header = d.querySelector('.dialog-head');
        header.prepend(back);
        header.querySelector('h2').after(stamp, erase);
      });
      summary.addEventListener('scroll', dismiss);

      function openBulk() {
        const dialog = popup('批量删除记忆');
        dialog.append(el('p', '确认后将删除所选项目或类型下的全部记忆，不受搜索结果限制。'));
        for (const [title, key] of [
          ['按项目删除', 'pid'],
          ['按类型删除', 'type'],
        ]) {
          const groups = new Map();
          for (const m of state.items) {
            if (!m[key]) continue;
            if (!groups.has(m[key])) groups.set(m[key], []);
            groups.get(m[key]).push(m);
          }
          if (!groups.size) continue;
          const section = el('section', '', 'bulkSection');
          section.append(el('h3', title, 'text-titleSmall'));
          for (const rows of groups.values()) {
            const name = key === 'pid' ? rows[0].project : rows[0].type;
            const row = el('div', '', 'bulkRow');
            const action = button(
              '删除',
              () =>
                removeItems(
                  rows,
                  false,
                  () => {
                    dialog.close();
                    refresh();
                  },
                  name,
                ),
              'btn btn-danger-ghost',
            );
            action.ariaLabel = '删除「' + name + '」的全部记忆';
            row.append(el('span', name + ' · ' + rows.length + ' 条'), action);
            section.append(row);
          }
          dialog.append(section);
        }
      }
      function dismiss() {
        if (menu) {
          menu.remove();
          trigger.ariaExpanded = 'false';
          menu = trigger = null;
        }
      }
      function actions(m, b) {
        if (trigger === b) {
          dismiss();
          return;
        }
        dismiss();
        const pane = el('div', '', 'memoryActions');
        menu = pane;
        trigger = b;
        b.ariaExpanded = 'true';
        pane.popover = 'auto';
        pane.setAttribute('role', 'menu');
        pane.ariaLabel = '记忆操作';
        function item(label, fn, danger = false) {
          const action = button(
            label,
            () => {
              dismiss();
              b.focus({ preventScroll: true });
              fn();
            },
            danger ? 'removeMemory' : '',
          );
          action.setAttribute('role', 'menuitem');
          pane.append(action);
        }
        item('修改', () => {
          if (fields[m.id]) {
            d.close();
            $('#' + m.id).focus();
          } else editMemory(m, refresh);
        });
        if (!expired(m))
          item(m.paused ? '恢复' : '停用', () => {
            m.paused = !m.paused;
            if (commit()) refresh(m.id);
          });
        item('删除', () => removeItems([m], false, refresh), true);
        pane.onkeydown = (e) => {
          if (e.key === 'Escape' || e.key === 'Tab') {
            e.stopPropagation();
            e.preventDefault();
            dismiss();
            b.focus({ preventScroll: true });
            return;
          }
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            const buttons = Array.from(pane.children),
              i = buttons.indexOf(document.activeElement);
            buttons[(i + (e.key === 'ArrowDown' ? 1 : -1) + buttons.length) % buttons.length].focus();
          }
        };
        pane.ontoggle = (e) => {
          if (e.newState === 'closed' && menu === pane) dismiss();
        };
        d.querySelector('dialog').append(pane);
        pane.showPopover();
        const r = b.getBoundingClientRect(),
          h = pane.offsetHeight;
        pane.style.left = Math.max(8, r.right - pane.offsetWidth) + 'px';
        pane.style.top =
          (r.bottom + 4 + h > innerHeight - 8 ? Math.max(8, r.top - h - 4) : r.bottom + 4) + 'px';
        pane.firstElementChild.focus({ preventScroll: true });
      }
      list.addEventListener('scroll', dismiss);
      d.addEventListener('open-change', (e) => {
        if (!e.detail.open) dismiss();
      });
      const resize = new ResizeObserver(dismiss);
      resize.observe(list);
      d.addEventListener('open-change', (e) => {
        if (!e.detail.open) resize.disconnect();
      });
      function refresh(focusId) {
        dismiss();
        renderSummary();
        const scroll = list.scrollTop;
        bulk.disabled = !state.items.length;
        list.replaceChildren();
        if (!managing) return;
        const term = search.value.trim().toLowerCase();
        const rows = term
          ? state.items.filter((m) =>
              [m.text, m.source, memoryRange(m), date(m)].some((v) => v.toLowerCase().includes(term)),
            )
          : state.items;
        if (!rows.length) list.append(el('div', term ? '未找到相关记忆' : '暂无记忆', 'memoryEmpty'));
        let focus;
        for (const m of rows) {
          const row = el('article', '', 'memoryRow'),
            body = el('div', '', 'memoryText'),
            copy = el('div', m.text, 'memoryCopy');
          const more = button('', () => actions(m, more), 'memoryMore');
          more.ariaLabel = '更多操作：' + m.text.slice(0, 30);
          more.setAttribute('aria-haspopup', 'menu');
          more.ariaExpanded = 'false';
          more.innerHTML = '<mai-icon name="gengduo" size="md" aria-hidden="true"></mai-icon>';
          if (m.id === focusId) focus = more;
          if (expired(m) || m.paused)
            copy.prepend(el('span', expired(m) ? '已失效' : '已停用', 'memoryState'));
          body.append(copy, memoryFacts(m));
          row.append(body, more);
          list.append(row);
        }
        list.scrollTop = scroll;
        focus?.focus({ preventScroll: true });
      }
      refresh();
    }
    window.addEventListener('storage', (e) => {
      if (e.key === key) {
        all('.pm').forEach((d) => d.close());
        loadPrefs();
      }
    });
    loadPrefs();
  }

  (() => {
    const button = document.querySelector('#settingsAssistant');
    const face = button.querySelector('.moreai-face'),
      white = face.querySelector('.moreai-sclera'),
      pupil = face.querySelector('.moreai-pupil');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let press = null,
      dragged = false,
      position = null,
      targetX = 0,
      targetY = 0,
      x = 0,
      y = 0,
      raf = 0,
      previous = 0;
    function place(left, top) {
      const maxX = Math.max(0, innerWidth - 64),
        maxY = Math.max(0, innerHeight - 64);
      const px = Math.min(maxX, Math.max(0, left)),
        py = Math.min(maxY, Math.max(0, top));
      Object.assign(button.style, { left: px + 'px', top: py + 'px', right: 'auto', bottom: 'auto' });
      position = [px / maxX || 0, py / maxY || 0];
    }
    function fit() {
      if (position) place(position[0] * (innerWidth - 64), position[1] * (innerHeight - 64));
    }
    addEventListener('resize', fit);
    button.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      const r = button.getBoundingClientRect();
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top };
      dragged = false;
      face.dataset.state = 'drag';
      button.setPointerCapture(e.pointerId);
    });
    button.addEventListener('pointermove', (e) => {
      if (!press || press.id !== e.pointerId) return;
      const dx = e.clientX - press.x,
        dy = e.clientY - press.y;
      if (Math.hypot(dx, dy) >= 4) dragged = true;
      if (dragged) place(press.left + dx, press.top + dy);
    });
    function release(e) {
      if (press?.id !== e.pointerId) return;
      press = null;
      face.dataset.state = 'idle';
      gaze(e);
    }
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
      button.addEventListener(name, release);
    button.onclick = (e) => {
      if (dragged && e.detail) e.preventDefault();
      dragged = false;
    };
    const scale = 64 / 50.0452;
    function move(now) {
      const dt = previous ? Math.min(48, now - previous) : 16;
      const k = reduced.matches ? 1 : 1 - Math.exp(-dt / 110);
      previous = now;
      x += (targetX - x) * k;
      y += (targetY - y) * k;
      white.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      const home = targetX === 0 && targetY === 0 ? (4 * 64) / 104 : 0;
      pupil.style.transform = 'translate(' + (x * 1.45 + home) + 'px,' + y * 1.45 + 'px)';
      if (Math.hypot(targetX - x, targetY - y) > 0.01) raf = requestAnimationFrame(move);
      else {
        raf = 0;
        previous = 0;
      }
    }
    function gaze(e) {
      if (press) return;
      const r = button.getBoundingClientRect();
      let dx = 0,
        dy = 0;
      if (e && !reduced.matches && e.pointerType !== 'touch') {
        dx = e.clientX - r.left - 32;
        dy = e.clientY - r.top - 32;
      }
      const factor = (4.5 * scale) / Math.max(72, Math.hypot(dx, dy));
      targetX = dx * factor;
      targetY = dy * factor;
      if (!raf) raf = requestAnimationFrame(move);
    }
    addEventListener('pointermove', gaze, { passive: true });
    addEventListener('blur', () => gaze());
    reduced.addEventListener('change', () => gaze());
    gaze();
  })();
})();
