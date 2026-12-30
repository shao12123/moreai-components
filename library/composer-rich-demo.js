(() => {
  const composer = document.getElementById('rich-demo');
  const log = document.getElementById('rich-log');
  const urls = new Set(); let counter = 0;
  const localized = () => {
    const en = MoreAI.getLocale() === 'en-US';
    composer.mentions = [{ id: 'skill:analysis', kind: 'skill', icon: 'jineng', label: en ? 'Analyze data' : '分析数据', description: en ? 'Analyze reports and spreadsheets' : '分析报告与表格' },
      { id: 'connector:docs', kind: 'connector', icon: 'lianjie', label: en ? 'Team documents' : '团队文档', description: en ? 'Search the team library' : '检索团队资料' }];
    composer.placeholder = en ? 'Type here, or / to select a resource' : '在这里输入，或输入 / 选择资源';
  };
  localized(); composer.suggestions = [];
  composer.value = MoreAI.getLocale() === 'en-US' ? 'Write an outline using these references.' : '请结合参考资料，写一份结构清晰的方案。';
  document.addEventListener('mai-locale', localized);
  document.getElementById('rich-add').addEventListener('mousedown', event => event.preventDefault());
  document.getElementById('rich-add').addEventListener('click', () => composer.insertAttachment({ id: 'template:' + (++counter), label: MoreAI.getLocale() === 'en-US' ? 'Reference template' : '参考模板', icon: 'wendang-PPT' }));
  document.getElementById('rich-undo').addEventListener('click', () => composer.undo());
  document.getElementById('rich-redo').addEventListener('click', () => composer.redo());
  document.getElementById('rich-disabled').addEventListener('change', event => composer.disabled = event.target.checked);
  const addFiles = files => {
    for (const file of files) {
      let preview;
      if (file.type.startsWith('image/') || file.type.startsWith('video/')) {
        const src = URL.createObjectURL(file); urls.add(src); preview = { type: file.type.startsWith('video/') ? 'video' : 'image', src };
      }
      composer.insertAttachment({ id: 'file:' + (++counter), label: file.name, icon: file.type.startsWith('image/') ? 'tupian' : 'wendang', preview });
    }
  };
  const upload = document.getElementById('rich-upload');
  document.getElementById('rich-file').addEventListener('click', () => { if (!composer.disabled) upload.click(); });
  upload.addEventListener('change', () => { addFiles(upload.files); upload.value = ''; });
  composer.addEventListener('files-add', event => addFiles(event.detail.files));
  composer.addEventListener('editor-change', event => { const d = event.detail; log.textContent = JSON.stringify({ value: d.value, attachmentIds: d.attachmentIds, mentionIds: d.mentionIds }, null, 2); });
  composer.addEventListener('submit', event => { log.textContent = (MoreAI.getLocale() === 'en-US' ? 'Submit: ' : '提交：') + event.detail.value; });
  window.addEventListener('pagehide', () => { urls.forEach(url => URL.revokeObjectURL(url)); urls.clear(); });
})();
