// A local demo conversation. No prompt text goes into the URL.
window.createChatView = function(main,home,composer) {
  const chat=main.querySelector('.chat-view');
  const heading=chat.querySelector('h2');
  const log=chat.querySelector('.messages-inner');
  const follow=chat.querySelector('mai-composer');
  const back=chat.querySelector('.chat-back');
  const title=document.title;
  const avatar=()=>document.querySelector('#chat-avatar').content.firstElementChild.cloneNode(true);
  const floater=chat.querySelector('.ai-float');
  floater.append(avatar());
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function restEyes(face){
    face.style.removeProperty('--eye-x');
    face.style.removeProperty('--eye-y');
    face.style.removeProperty('--rest-x');
  }
  function resetGaze(){
    chat.querySelectorAll('.ai-face').forEach(restEyes);
  }
  window.addEventListener('blur',resetGaze);
  document.documentElement.addEventListener('pointerleave',resetGaze);
  reduced.addEventListener('change',resetGaze);
  let drag;
  floater.addEventListener('pointerdown',event=>{
    if(event.button!==0)return;
    const box=floater.getBoundingClientRect();
    drag={dx:event.clientX-box.x,dy:event.clientY-box.y};
    floater.setPointerCapture(event.pointerId);
  });
  floater.addEventListener('lostpointercapture',()=>{drag=null;});
  window.addEventListener('pointermove',event=>{
    if(chat.hidden || chat.inert)return;
    if(drag){
      const panel=floater.parentElement.getBoundingClientRect();
      floater.style.left=Math.max(0,Math.min(panel.width-64,event.clientX-panel.x-drag.dx))+'px';
      floater.style.top=Math.max(0,Math.min(panel.height-64,event.clientY-panel.y-drag.dy))+'px';
    }
    if(reduced.matches)return;
    for(const face of chat.querySelectorAll('.ai-face')){
      const box=face.getBoundingClientRect();
      const x=event.clientX-box.x-box.width/2,y=event.clientY-box.y-box.height/2;
      const r=Math.hypot(x,y);
      const floating=face.parentElement===floater;
      // MoreAI's idle pose looks four SVG units to the right. Only the
      // floating assistant follows the pointer beyond the 112px near field.
      if(!box.width || r<=.5 || (floating ? drag : r>=112)){
        restEyes(face);
        continue;
      }
      const weight=floating ? 1 : Math.min(1,(112-r)/36);
      face.style.setProperty('--rest-x','0px');
      const scale=weight*4.5/Math.max(72,r);
      face.style.setProperty('--eye-x',x*scale+'px');
      face.style.setProperty('--eye-y',y*scale+'px');
    }
  });
  // A full reload starts a fresh demo without saving prompt text.
  if(location.hash==='#conversation')history.replaceState(null,'',location.pathname+location.search);
  let replyTimer, pending;
  const prompts={
    '文档写作':'这份文档主要写给谁看？我可以先整理一份提纲。',
    '数据分析':'你希望重点看哪些指标？可以把一小段数据贴在这里。',
    'PPT 制作':'这次演示面向哪些听众，预计讲多长时间？',
    '创意设计':'希望用在哪个场景？可以补充尺寸、风格或参考素材。',
    '深度研究':'你想聚焦哪个时间范围或行业？',
    '定时任务':'希望在什么时候执行，需要重复吗？'
  };
  function appendTurn(text,mode) {
    clearTimeout(replyTimer);
    if(pending)pending.remove();
    const started=performance.now();
    const user=document.createElement('div');
    user.className='user-msg';
    user.textContent=text;
    const answer=document.createElement('div');
    answer.className='assistant-turn';
    answer.innerHTML=`
      <div class="think-row"><span class="think-name">MoreAI</span></div>
      <div class="think-status">思考中…</div>
      <p hidden></p>`;
    answer.querySelector('.think-row').prepend(avatar());
    log.append(user,answer);
    pending=answer;
    const scroll=chat.querySelector('.messages');
    scroll.scrollTop=scroll.scrollHeight;
    follow.setGenerating(()=>{
      clearTimeout(replyTimer);
      answer.querySelector('.think-status').textContent='已停止生成';
      pending=null;
      follow.setGenerating(null);
    });
    replyTimer=setTimeout(()=>{
      follow.setGenerating(null);
      const seconds=Math.round((performance.now()-started)/1000);
      answer.querySelector('.think-status').outerHTML=`
        <details class="chat-progress">
          <summary class="think-status">已完成<span class="think-meta">${seconds} 秒<span class="think-chev-box"><svg class="think-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></span></summary>
          <div class="exec">
            <div class="exec-bar"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.2" fill="none" stroke="var(--success-color)" stroke-width="1.5"/><path d="M5.2 8.1 7.1 10 10.8 6.1" fill="none" stroke="var(--success-color)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>已执行 2 个步骤</div>
            <ol class="exec-list"><li>接收消息</li><li>生成演示回复</li></ol>
          </div>
        </details>`;
      answer.querySelector('p').hidden=false;
      answer.querySelector('p').textContent=mode ?
        prompts[mode] || '你希望得到什么形式的结果？可以告诉我使用场景、受众或篇幅要求。' :
        '已记录你的补充。当前为交互演示，未连接模型。';
      if(scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<120)scroll.scrollTop=scroll.scrollHeight;
      pending=null;
    },3500);
  }
  function resizeInput(){
    const field=follow.querySelector('textarea');
    if(!field)return;
    field.rows=1;
    field.style.height='auto';
    field.style.height=Math.min(96,field.scrollHeight)+'px';
  }
  follow.addEventListener('input',resizeInput);
  follow.addEventListener('submit',event=>{
    const text=event.detail?.message;
    if(!text || chat.inert)return;
    appendTurn(text);
    follow.value='';
    follow.updateComplete.then(resizeInput);
    (follow.editor || follow.querySelector('textarea'))?.focus();
  });
  back.addEventListener('click',()=>history.back());
  document.addEventListener('click',event=>{
    if(main.hasAttribute('data-chat-open') && event.target.closest('.sidebar [data-nav-id="assistant-home"]'))history.back();
  });

  function prepare(detail) {
    history.pushState({assistantChat:true},'', '#conversation');
    main.setAttribute('data-chat-entering','');
    home.inert=true;
    chat.inert=true;
    chat.style.visibility='hidden';
    chat.hidden=false;
    const topic=detail.message.replace(/\s+/g,' ');
    heading.textContent=topic.length>36 ? Array.from(topic).slice(0,35).join('')+'…' : topic;
    follow.value='';
    follow.updateComplete.then(resizeInput);
    log.replaceChildren();
    appendTurn(detail.message,detail.mode || '工作助手');
    // Only the currently mounted demo chat is resumable. Never persist its text.
    document.querySelector('.sidebar[data-sidebar]')?.dispatchEvent(new CustomEvent('sidebar-project-chat', {
      detail: detail.projectId ? {
        id: detail.projectId,
        title: detail.value?.trim().slice(0, 36) || '新建对话',
        open() {
          if (!chat.hidden) return;
          history.pushState({assistantChat:true}, '', '#conversation');
          show(true);
        }
      } : null
    }));
  }
  function show(open) {
    main.removeAttribute('data-chat-entering');
    chat.style.visibility='';
    resetGaze();
    home.inert=open;
    chat.inert=!open;
    chat.hidden=!open;
    main.toggleAttribute('data-chat-open',open);
    document.title=open ? 'MoreAI · 对话' : title;
    if(open)composer.value='';
    main.dispatchEvent(new CustomEvent('chat-view',{detail:open}));
    if(open)back.focus({preventScroll:true});
  }
  return {chat,prepare,show};
};
