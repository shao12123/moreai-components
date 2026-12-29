// Interactive integration specimen; production hosts retain their own editor and data.
(() => {
  const composer = document.getElementById('host-demo');
  const editor = document.getElementById('host-editor');
  const tools = document.getElementById('host-tools');
  const meta = document.getElementById('host-meta');
  const input = document.getElementById('host-input');
  const references = document.getElementById('host-references');
  for (const node of [editor, tools, meta]) node.hidden = false;
  Object.assign(composer, { editorContent: editor, toolsContent: tools, metaContent: meta,
    suggestions: [], submitEnabled: false });
  const sync = () => {
    composer.value = input.value;
    composer.submitEnabled = input.value.trim().length > 0;
  };
  input.addEventListener('input', sync);
  document.getElementById('host-add').addEventListener('click', () => {
    if (!references.childElementCount) {
      const tag = document.createElement('mai-tag');
      tag.textContent = 'Reference';
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'home-icon-btn';
      remove.setAttribute('aria-label', 'Remove reference');
      const icon = document.createElement('mai-icon');
      icon.name = 'guanbi-xiao';
      icon.size = 'sm';
      remove.append(icon);
      const reference = document.createElement('span');
      reference.append(tag, remove);
      remove.addEventListener('click', () => reference.remove());
      references.append(reference);
    }
    input.focus();
  });
  document.getElementById('host-project').addEventListener('click', event => {
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
    button.classList.toggle('is-on', button.getAttribute('aria-pressed') === 'true');
  });
  const submit = () => {
    if (!composer.submitEnabled || composer.disabled) return;
    document.getElementById('host-log').textContent = input.value;
    input.value = '';
    sync();
  };
  composer.addEventListener('submit', submit);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      submit();
    }
  });
})();
