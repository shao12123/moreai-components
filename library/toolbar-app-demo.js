// Minimal component specimens: data/properties/events only; no business handlers.
window.setupToolbarAppDemo = function (frame, copy) {
  const doc = frame.contentDocument, toolbar = doc.querySelector('mai-toolbar');
  const article = frame.closest('article'), kind = frame.dataset.layoutPreview;
  const output = article.querySelector('[data-toolbar-events]');
  let state = 'populated', order = 'default', badgeCount = 120;
  const shellPreview = frame.dataset.previewPage === 'shell';
  const footer = doc.createElement('div');
  footer.className = 'nav-project-empty';
  const header = doc.createElement('div'); header.className='nav-project-empty';
  const actions = () => [
    {id:'action-1',label:copy('操作一','Action one')},
    {id:'action-disabled',label:copy('禁用操作','Disabled action'),disabled:true},
  ];
  function render() {
    const builtinActions = order === 'default' ? undefined : order === 'delete-first' ? ['delete','rename'] : ['rename',{id:'custom',label:copy('自定义操作','Custom action')},'delete'];
    toolbar.data = {
      calendar:true,
      organization:{id:'workspace',name:copy('工作空间','Workspace')},
      navigation:kind==='badges' ? [
        {id:'home',label:copy('首页','Home'),icon:'AIzhushou',badge:2},
        {id:'messages',label:copy('消息','Messages'),icon:'xiaoxi',badge:badgeCount,children:[{id:'inbox',label:copy('收件箱','Inbox'),badge:badgeCount}]}
      ] :kind==='navigation' ? [
        {id:'home',label:copy('首页','Home'),icon:'AIzhushou'},
        {id:'group',label:copy('导航分组','Navigation group'),icon:'gaishu',children:[{id:'child',label:copy('子项','Child item')},{id:'disabled',label:copy('禁用项','Disabled item'),disabled:true}]},
      ] : (kind==='narrow'||shellPreview||kind==='history') ? [{id:'home',label:copy('首页','Home'),icon:'AIzhushou'}] : [],
      projects:kind==='shortcuts' ? {createEnabled:true,headerActions:[{id:'open-folder',label:copy('打开文件夹','Open folder'),icon:'wenjian2'}],items:[{id:'project',label:copy('项目','Project'),quickActions:[{id:'new-chat',label:copy('新建对话','New conversation'),icon:'jia'}]}]} :kind==='builtin' ? {items:[{id:'project',label:copy('项目','Project'),actions:builtinActions,children:[{id:'child-session',label:copy('项目内会话','Project conversation'),actions:builtinActions}]}]} :kind==='lists' ? {createEnabled:true,items:[{id:'project',label:copy('项目','Project'),actions:actions(),children:[{id:'session',label:copy('项目内会话','Project conversation'),actions:actions()}]}]}
        :kind==='states' ? {loading:state==='loading',items:state==='populated'?[{id:'item',label:copy('列表项','List item'),actions:[]}]:[]} :undefined,
      recent:kind==='history' ? {previewCount:3,stickyHeader:true,items:Array.from({length:16},(_,i)=>({id:`history-${i}`,label:copy('会话 ','Conversation ')+(i+1),actions:[]}))} :kind==='builtin' ? {items:[{id:'session',label:copy('会话','Conversation'),actions:builtinActions}]} :kind==='lists' ? {items:[{id:'recent',label:copy('最近会话','Recent conversation'),actions:actions()}]}:undefined,
      user:['account','narrow'].includes(kind) ? {id:'user',name:copy('用户','User'),...(kind==='account'?{plan:'Pro',credits:100,actions:[
        {id:'menu-item',label:copy('菜单项','Menu item')},
        {id:'submenu',label:copy('二级菜单','Submenu'),value:'one',options:[{id:'one',label:copy('选项一','Option one')},{id:'two',label:copy('选项二','Option two')}]},
      ]}:{})}:undefined,
    };
    if(kind==='header'){header.textContent=copy('顶部自定义内容','Custom header content');toolbar.headerContent=header;}
    if(kind==='footer'){
      footer.textContent=copy('自定义内容','Custom content');toolbar.footerContent=footer;
    }
  }
  for(const name of ['navigate','action','rename','delete','state-change','group-change','collection-change'])toolbar.addEventListener(name,event=>{
    if(!output)return;const {anchor,...detail}=event.detail;
    output.removeAttribute('data-i18n');output.textContent=`${name}: ${JSON.stringify(detail)}`;if(name==='rename'||name==='delete')output.closest('details').open=true;
  });
  article.querySelectorAll('[data-select-item]').forEach(button=>button.addEventListener('click',()=>{toolbar.activeId=button.dataset.selectItem;}));
  article.querySelectorAll('[data-list-state]').forEach(button=>button.addEventListener('click',()=>{state=button.dataset.listState;render();}));
  article.querySelectorAll('[data-builtin-order]').forEach(button=>button.addEventListener('click',()=>{order=button.dataset.builtinOrder;render();}));
  article.querySelectorAll('[data-calendar-active]').forEach(button=>button.addEventListener('click',()=>{toolbar.activeId=button.dataset.calendarActive==='true'?'calendar':'';}));
  article.querySelector('[data-badge-update]')?.addEventListener('click',()=>{badgeCount=badgeCount?0:120;render();});
  toolbar.activeId=kind==='navigation'?'home':'';
  if(kind==='navigation')toolbar.expandedGroups=['group'];
  if(kind==='mounts'){
    const shell=doc.querySelector('mai-app-shell');doc.body.style.height='100vh';shell.contained=true;shell.toolbarContent=toolbar;shell.mainContent=doc.querySelector('main');
    let updates=0;article.querySelector('[data-mount-update]')?.addEventListener('click',()=>{render();toolbar.data={...toolbar.data,organization:{id:'workspace',name:'Workspace '+(++updates)}};});
  }
  render();return render;
};
