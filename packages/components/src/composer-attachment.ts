import { html, nothing, render } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { t, subscribeLocale } from './i18n';
import './components/mai-icon';

export interface ComposerAttachment {
  id: string;
  label: string;
  icon?: string;
  iconColor?: string;
  status?: 'ready' | 'uploading' | 'error';
  removable?: boolean;
  preview?: { type: 'image' | 'video' | 'text'; src?: string; text?: string };
}

export interface ComposerAttachmentOptions {
  disabled?: boolean;
  locale?: string;
  iconSrc?: string;
  removeLabel?: string;
  uploadingLabel?: string;
  errorLabel?: string;
  title?: string;
}

const colors: Record<string, string> = {
  'wendang-PPT': 'var(--chat-file-ppt-foreground)',
  'wendang-pdf': 'var(--chat-file-ppt-foreground)',
  'wendang-xlsx': 'var(--chat-file-xlsx-foreground)',
  tupian: 'var(--chat-file-xlsx-foreground)',
  'wendang-md': 'var(--chat-file-md-foreground)',
  shipin: 'var(--color-purple-1)',
  'daima-wenjian': 'var(--color-purple-1)',
};

/** 同一模板供默认附件区和外部富文本编辑器使用，不涉及上传或业务数据。 */
export function composerAttachmentTemplate(item: ComposerAttachment, options: ComposerAttachmentOptions = {}) {
  const icon = item.icon || 'wendang';
  const loading = item.status === 'uploading';
  const failed = item.status === 'error';
  const removeLabel = options.removeLabel || t('composer.attachment.remove', undefined, options.locale);
  const status = loading
    ? options.uploadingLabel || t('composer.attachment.uploading', undefined, options.locale)
    : failed ? options.errorLabel || t('composer.attachment.error', undefined, options.locale) : '';
  const remove = (event: Event) => {
    event.stopPropagation();
    if (options.disabled || item.removable === false) return;
    (event.currentTarget as HTMLElement).dispatchEvent(new CustomEvent('attachment-remove', {
      detail: { id: item.id }, bubbles: true, composed: true,
    }));
  };
  return html`<span class="mai-composer-attachment" data-status=${item.status || 'ready'}
    aria-description=${options.title || status || nothing} aria-busy=${loading ? 'true' : 'false'} aria-invalid=${failed ? 'true' : 'false'}>
    <span class="mai-composer-attachment-mark">
      ${options.iconSrc && !loading
        ? html`<img src=${options.iconSrc} alt="" width="14" height="14" />`
        : html`<mai-icon class=${loading ? 'mai-composer-spin' : ''} name=${loading ? 'jiazai' : icon} size="sm"
            style=${styleMap({ color: item.iconColor || colors[icon] || 'var(--chat-file-doc-foreground)' })}></mai-icon>`}
      ${!options.disabled && item.removable !== false ? html`<button type="button" data-composer-remove
        class="mai-composer-attachment-remove" aria-label=${removeLabel}
        @mousedown=${(event: MouseEvent) => event.preventDefault()} @click=${remove}>
        <mai-icon name="guanbi-xiao" size="sm"></mai-icon>
      </button>` : nothing}
    </span>
    <span class="mai-composer-attachment-label">${item.label}</span>
    ${failed ? html`<span class="mai-composer-attachment-error" role="img" aria-label=${status}>!</span>` : nothing}
  </span>`;
}

/** 外部编辑器创建一次节点，随后 update；卸载时 destroy，组件不改变编辑器文档。 */
export function createComposerAttachment(item: ComposerAttachment, options: ComposerAttachmentOptions = {}) {
  const element = document.createElement('span');
  element.className = 'mai-composer-attachment-node';
  let disposed = false;
  let current = item;
  let currentOptions = options;
  const update = (next: ComposerAttachment, nextOptions: ComposerAttachmentOptions = {}) => {
    if (disposed) return;
    current = next; currentOptions = nextOptions;
    render(composerAttachmentTemplate(next, nextOptions), element);
  };
  const unsubscribe = subscribeLocale(() => { if (!currentOptions.locale) update(current, currentOptions); });
  update(item, options);
  const preview = document.createElement('div'); preview.className = 'mai-composer-attachment-preview'; preview.hidden = true;
  if (typeof preview.showPopover === 'function') preview.popover = 'manual';
  element.append(preview);
  const hide = () => { if (preview.hidePopover && preview.matches(':popover-open')) preview.hidePopover(); preview.hidden = true; preview.replaceChildren(); };
  const show = () => {
    const data = current.preview; if (!data || current.status === 'uploading' || current.status === 'error') return;
    preview.replaceChildren();
    if (data.type === 'text') { const pre = document.createElement('pre'); pre.textContent = (data.text || '').slice(0, 2000); preview.append(pre); }
    else if (data.src && /^(https?:|blob:|data:image\/)/i.test(data.src)) {
      const media = document.createElement(data.type === 'video' ? 'video' : 'img'); media.src = data.src;
      if (media instanceof HTMLVideoElement) { media.muted = true; media.controls = true; media.playsInline = true; }
      preview.append(media);
    } else return;
    preview.hidden = false; if (preview.showPopover) preview.showPopover();
    const box = element.getBoundingClientRect();
    preview.style.left = `${Math.max(8, Math.min(box.left, innerWidth - 288))}px`;
    preview.style.top = `${box.top > 230 ? box.top - Math.min(preview.offsetHeight, 220) - 6 : box.bottom + 6}px`;
  };
  element.addEventListener('mouseenter', show); element.addEventListener('mouseleave', hide);
  element.addEventListener('focusin', show); element.addEventListener('focusout', hide);
  return { element, update, destroy: () => { disposed = true; unsubscribe(); hide(); element.removeEventListener('mouseenter', show); element.removeEventListener('mouseleave', hide); element.removeEventListener('focusin', show); element.removeEventListener('focusout', hide); preview.remove(); render(nothing, element); } };
}
