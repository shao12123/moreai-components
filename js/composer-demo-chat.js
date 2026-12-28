(() => {
  const composer = document.querySelector('mai-composer');
  const messages = document.querySelector('.messages');
  const list = messages.querySelector('.messages-inner');
  composer.addEventListener('submit', event => {
    const user = document.createElement('div');
    user.className = 'user-msg';
    user.textContent = event.detail.message;
    const reply = document.createElement('div');
    reply.className = 'assistant-turn';
    reply.role = 'status';
    reply.textContent = '思考中…';
    list.append(user, reply);
    composer.value = '';
    composer.querySelector('textarea').focus();
    messages.scrollTop = messages.scrollHeight;
    function finish(text) {
      reply.textContent = text;
      composer.setGenerating(null);
    }
    const timer = setTimeout(() => finish('已收到消息。当前为交互演示，未连接模型。'), 3500);
    composer.setGenerating(() => {
      clearTimeout(timer);
      finish('已停止生成');
    });
  });
})();
