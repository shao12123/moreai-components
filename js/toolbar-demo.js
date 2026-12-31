/* Page-owned sample data and business actions. Never imported by the component package. */
(function () {
  const root = new URL('../', document.currentScript.src);
  const fixtures = {
  "organization": {
    "id": "demo-org",
    "name": "aqua空间"
  },
  "navigation": [
    {
      "id": "assistant-home",
      "label": "Chat",
      "icon": "AIzhushou",
      "href": "demos/assistant-home/index.html?v=nav-gray4-1"
    },
    {
      "id": "overview",
      "label": "仪表盘",
      "icon": "gaishu"
    },
    {
      "id": "tasks",
      "label": "任务",
      "icon": "renwuliebiao",
      "defaultId": "my-tasks",
      "children": [
        {
          "id": "my-tasks",
          "label": "我的任务"
        },
        {
          "id": "scheduled-tasks",
          "label": "定时任务"
        }
      ]
    },
    {
      "id": "message-group",
      "label": "消息通知",
      "icon": "xiaoxi",
      "defaultId": "messages",
      "children": [
        {
          "id": "ai-messages",
          "label": "AI 消息"
        },
        {
          "id": "messages",
          "label": "IM 消息"
        },
        {
          "id": "contacts",
          "label": "通讯录"
        }
      ]
    },
    {
      "id": "office",
      "label": "云文档",
      "icon": "wenjian2"
    },
    {
      "id": "apps",
      "label": "应用&资源",
      "icon": "gaishu",
      "children": [
        {
          "id": "inspire",
          "label": "灵感社区",
          "href": "demos/inspire/index.html?v=nav-gray4-1"
        },
        {
          "id": "market",
          "label": "专家·技能·连接器",
          "href": "demos/market/index.html?tab=experts&v=nav-gray4-1"
        },
        {
          "id": "meetings",
          "label": "会议"
        },
        {
          "id": "code-editor",
          "label": "More Code"
        }
      ]
    }
  ],
  "projects": [
    {
      "id": "0",
      "title": "UI测试",
      "description": ""
    },
    {
      "id": "1",
      "title": "俄罗斯方块在线对战",
      "description": ""
    }
  ],
  "recent": [
    {
      "id": "conversation-detail",
      "label": "历史消息 1",
      "href": "demos/conversation-detail/index.html"
    },
    {
      "id": "conversation-weekly",
      "label": "历史消息 2",
      "href": "demos/conversation-weekly/index.html"
    }
  ]
};
  const controllers = new WeakMap();
  let store;
  function projectStore() {
    if (store) return store;
    let items = structuredClone(fixtures.projects);
    try {
      const saved = JSON.parse(sessionStorage.getItem('moreai.demo.projects') || 'null');
      if (Array.isArray(saved?.items)) items = saved.items;
      else if (Array.isArray(saved)) items = [...saved.filter(x => typeof x === 'string').map((title, i) => ({ id: String(items.length + i), title, description: '' })), ...items];
    } catch (_) {}
    store = { items, save() { try { sessionStorage.setItem('moreai.demo.projects', JSON.stringify({ items: store.items })); } catch (_) {} } };
    return store;
  }
  function projectDialog(mode, project, confirm) {
    var dialog = document.createElement("dialog");
    dialog.className = "sidebar-project-dialog";
    dialog.setAttribute("data-mai-toolbar-overlay", "");
    dialog.dataset.mode = mode;
    var labels = {
      create: ["新建项目", "创建并进入"],
      rename: ["编辑标题", "确认"],
      delete: ["删除项目", "确认删除"],
      detail: ["项目详情", "新建对话"]
    }[mode];
    dialog.setAttribute("aria-label", labels[0]);
    dialog.innerHTML = '<form><h2></h2><div class="project-fields"></div><footer><button type="button">取消</button><button type="submit"></button></footer></form>';
    var form = dialog.querySelector("form");
    var fields = form.querySelector(".project-fields");
    var submit = form.querySelector('[type="submit"]');
    form.querySelector("h2").textContent = labels[0];
    submit.textContent = labels[1];
    form.querySelector('[type="button"]').onclick = function () { dialog.close(); };
    var input;
    var description;
    if (mode === "create" || mode === "rename") {
      var label = document.createElement("label");
      label.textContent = mode === "create" ? "项目名称" : "请输入新标题";
      input = document.createElement("input");
      input.className = "nav-project-name";
      input.placeholder = "例如：Q4 增长方案";
      input.value = project?.title || "";
      input.maxLength = 50;
      input.autofocus = true;
      label.append(input);
      fields.append(label);
      if (mode === "create") {
        var desc = document.createElement("label");
        desc.textContent = "说明（可选）";
        description = document.createElement("textarea");
        description.placeholder = "项目用途说明";
        desc.append(description);
        fields.append(desc);
      }
      input.oninput = function () {
        submit.disabled = !input.value.trim() || input.value.trim() === project?.title;
      };
      input.oninput();
    } else {
      var title = document.createElement("strong");
      title.textContent = project.title;
      var info = document.createElement("p");
      info.textContent = mode === "delete" ? "此操作将删除当前演示项目，且无法撤销。请确认以继续。" : project.description || "暂无项目说明";
      fields.append(title, info);
    }
    form.onsubmit = function (event) {
      event.preventDefault();
      if (submit.disabled) return;
      dialog.close();
      confirm(input?.value.trim(), description?.value.trim());
    };
    dialog.addEventListener("close", function () { dialog.remove(); }, { once: true });
    document.body.append(dialog);
    dialog.showModal();
    input?.select();
  }

  const english = { '仪表盘':'Dashboard', '任务':'Tasks', '我的任务':'My tasks', '定时任务':'Scheduled tasks', '消息通知':'Messages', 'AI 消息':'AI messages', 'IM 消息':'IM messages', '通讯录':'Contacts', '云文档':'Documents', '应用&资源':'Apps & resources', '灵感社区':'Inspiration', '专家·技能·连接器':'Experts · Skills · Connectors', '会议':'Meetings', '历史消息 1':'Conversation 1', '历史消息 2':'Conversation 2' };
  const copy = (zh, en) => window.MoreAI?.getLocale() === 'en-US' ? en : zh;
  const absolute = href => href ? new URL(href, root).href : undefined;
  async function mount(toolbar, options = {}) {
    if (controllers.has(toolbar)) return controllers.get(toolbar);
    const projects = projectStore();
    const expanded = new Set([projects.items[0]?.id]);
    let recentEdits = {};
    try { recentEdits = JSON.parse(sessionStorage.getItem('moreai.demo.recent') || '{}') || {}; } catch (_) {}
    let liveChat, timer;
    const notify = message => {
      const sidebar = toolbar.querySelector('[data-sidebar]');
      let notice = sidebar.querySelector('.sidebar-notice');
      if (!notice) { notice = document.createElement('div'); notice.className = 'sidebar-notice';notice.setAttribute('role', 'status');sidebar.append(notice); }
      clearTimeout(timer);notice.textContent = message;notice.hidden = false;timer = setTimeout(() => { notice.hidden = true; }, 2000);
    };
    const navigation = items => items.map(item => ({ ...item, label: copy(item.label, english[item.label] || item.label), href: absolute(item.href), children: item.children && navigation(item.children) }));
    function update() {
      const actions = [{ id:'rename',label:copy('重命名','Rename') },{ id:'delete',label:copy('删除','Delete') }];
      const recent = navigation(fixtures.recent).filter(item => recentEdits[item.id] !== null).map(item => ({ ...item, label:recentEdits[item.id] || item.label, actions:[actions[0],{ id:'share',label:copy('分享','Share') },{ id:'usage',label:copy('查看用量','Usage') },actions[1]] }));
      toolbar.data = {
        organization:fixtures.organization, navigation:navigation(fixtures.navigation),
        projects:{ createEnabled:true,items:projects.items.map(item => ({ id:item.id,label:item.title,actions:[{ id:'new-chat',label:copy('新建对话','New conversation') },{ id:'detail',label:copy('项目详情','Project details') },...actions],children:expanded.has(item.id) ? (liveChat?.id === item.id ? [{ id:'live-chat',label:liveChat.title }] : item.id === '0' ? recent : []) : undefined })) },
        recent:{items:recent}, calendar:true, promotion:{label:copy('升级到 Pro','Upgrade to Pro')},
        user:{id:'demo-user',name:'Tourists',plan:copy('体验版','Trial'),credits:99999,upgradeLabel:copy('升级套餐','Upgrade plan'),purchaseLabel:copy('购买积分','Buy credits'),actions:[
          {id:'settings',label:copy('系统设置','Settings'),icon:'shezhi'}, {id:'logs',label:copy('AI 日志','AI logs'),icon:'wenjian2'},
          {id:'language',label:copy('语言切换','Language'),value:window.MoreAI?.getLocale() || 'zh-CN',options:[{id:'zh-CN',label:'简体中文'},{id:'en-US',label:'English'}]},
          {id:'theme',label:copy('外观模式','Appearance'),value:document.documentElement.classList.contains('dark') ? 'dark':'light',options:[{id:'light',label:copy('浅色模式','Light')},{id:'dark',label:copy('深色模式','Dark')}]},
          {id:'logout',label:copy('退出','Sign out')},
        ]},
      };
    }
    const announceProjects = () => { projects.save();update();document.dispatchEvent(new CustomEvent('sidebar-projects-changed',{detail:projects.items})); };
    const go = href => { if (options.navigate !== false && !window.frameElement) location.assign(href); };
    function enter(project) { const destination = new URL('demos/assistant-home/index.html', root);destination.searchParams.set('project',project.id);go(destination.href); }
    function create(onCreated) {
      projectDialog('create',null,(title,description) => {
        const item = { id:crypto.randomUUID(),title,description };projects.items.unshift(item);expanded.add(item.id);announceProjects();
        if (typeof onCreated === 'function') onCreated(item);else enter(item);
      });
    }
    toolbar.activeId = new URLSearchParams(location.search).get('project') || document.body.dataset.demoNav || 'assistant-home';
    update();
    toolbar.addEventListener('navigate', event => {
      const {id,section,href,projectId} = event.detail;
      if (section === 'projects' && !projectId) { event.preventDefault();expanded.has(id) ? expanded.delete(id) : expanded.add(id);update();return; }
      toolbar.activeId = id;
      if (id === 'live-chat') { liveChat?.open();return; }
      if (href) { go(href);return; }
      const label = toolbar.querySelector(`[data-toolbar-id="${CSS.escape(id)}"]`)?.textContent;
      notify((label || id) + copy(' · 请在 MoreAI 客户端中使用',' · Available in the MoreAI client'));
    });
    toolbar.addEventListener('action', async event => {
      const {action,section,id,value} = event.detail;
      if (action === 'project-create') return create();
      if (section === 'projects' && projects.items.some(item => item.id === id)) {
        const item = projects.items.find(item => item.id === id);
        if (action === 'new-chat') return enter(item);
        if (['rename','delete','detail'].includes(action)) return projectDialog(action,item,title => {
          if (action === 'detail') return enter(item);
          if (action === 'rename') item.title = title; else projects.items.splice(projects.items.indexOf(item),1);
          announceProjects();
        });
      }
      if (section === 'recent' || event.detail.projectId) {
        const item = toolbar.data.recent.items.find(item => item.id === id);
        if (!item) return;
        if (action === 'share') { try { await navigator.clipboard.writeText(item.href);notify(copy('已复制演示链接','Demo link copied')); } catch (_) { notify(copy('无法复制链接','Unable to copy link')); }return; }
        if (action === 'usage') return notify(copy('演示对话暂无用量数据','No usage data for this demo'));
        if (action === 'rename' || action === 'delete') return projectDialog(action,{title:item.label},title => {
          recentEdits[id] = action === 'delete' ? null:title;
          try { sessionStorage.setItem('moreai.demo.recent',JSON.stringify(recentEdits)); } catch (_) {}
          update();
        });
      }
      if (action === 'language') { window.MoreAI.setLocale(value);return; }
      if (action === 'theme') { document.documentElement.classList.toggle('dark',value === 'dark');update();return; }
      if (action === 'settings') return go(absolute('demos/settings/index.html'));
      if (action === 'upgrade') return go(absolute('demos/pricing/index.html'));
      notify(copy('请在 MoreAI 客户端中使用此功能','Use this feature in the MoreAI client'));
    });
    const controller = {update,create};controllers.set(toolbar,controller);
    document.addEventListener('mai-locale', () => { if(toolbar.isConnected) update(); });
    await toolbar.updateComplete;
    toolbar.querySelector('[data-sidebar]').addEventListener('sidebar-create-project',event => create(event.detail));
    toolbar.querySelector('[data-sidebar]').addEventListener('sidebar-project-chat',event => { liveChat = event.detail;expanded.add(liveChat.id);update(); });
    return controller;
  }
  window.MoreAIToolbarDemo = {mount,projectStore,projectDialog};
  customElements.whenDefined('mai-toolbar').then(() => document.querySelectorAll('mai-toolbar[data-toolbar-demo]').forEach(toolbar => mount(toolbar)));
})();
