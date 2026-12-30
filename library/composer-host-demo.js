// Interactive integration specimen; production hosts retain their own editor and data.
(() => {
  const composer = document.getElementById('host-demo');
  const editor = document.getElementById('host-editor');
  const tools = document.getElementById('host-tools');
  const meta = document.getElementById('host-meta');
  meta.remove();
  const input = document.getElementById('host-input');
  const references = document.getElementById('host-references');
  for (const node of [editor, tools]) node.hidden = false;
  Object.assign(composer, { editorContent: editor, toolsContent: tools, projects: [{ id: 'sample', label: 'Example project' }], projectCreateEnabled: true,
    suggestions: [], submitEnabled: false });
  const sync = () => {
    composer.value = input.value;
    composer.submitEnabled = input.value.trim().length > 0;
  };
  input.addEventListener('input', sync);
  document.getElementById('host-add').addEventListener('click', () => {
    if (!references.childElementCount) {
      const view = MoreAI.createComposerAttachment({ id: 'reference', label: 'Reference', icon: 'wendang-PPT' });
      view.element.addEventListener('attachment-remove', () => { view.destroy(); view.element.remove(); });
      references.append(view.element);
    }
    input.focus();
  });
  composer.addEventListener('project-change', event => { composer.projectId = event.detail.projectId; });
  composer.addEventListener('project-create', () => {
    const id = String(composer.projects.length + 1);
    composer.projects = [...composer.projects, { id, label: 'Project ' + id }];
    composer.projectId = id;
  });
  const submit = () => {
    if (!composer.submitEnabled || composer.disabled) return;
    document.getElementById('host-log').textContent = input.value;
    input.value = '';
    sync();
  };
  composer.addEventListener('submit', submit);
  input.addEventListener('keydown', event => composer.handleEditorKeydown(event));
  const states = document.getElementById('states-demo');
  states.suggestions = [];
  const reset = () => { states.attachments = [
    { id: 'ready', label: 'Reference.pptx', icon: 'wendang-PPT' },
    { id: 'upload', label: 'Uploading.pdf', icon: 'wendang-pdf', status: 'uploading' },
    { id: 'error', label: 'Failed.csv', icon: 'wendang-xlsx', status: 'error' }
  ]; };
  reset();
  states.addEventListener('attachment-remove', event => { states.attachments = states.attachments.filter(item => item.id !== event.detail.id); });
  document.getElementById('composer-send-state').addEventListener('change', event => { states.sendState = event.target.value; });
  document.getElementById('composer-reset-attachments').addEventListener('click', reset);
})();
