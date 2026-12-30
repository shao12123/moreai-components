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
}

export interface ComposerAttachmentOptions {
  disabled?: boolean;
  locale?: string;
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
    title=${options.title ?? (status || item.label)} aria-busy=${loading ? 'true' : 'false'} aria-invalid=${failed ? 'true' : 'false'}>
    <span class="mai-composer-attachment-mark">
      <mai-icon class=${loading ? 'mai-composer-spin' : ''} name=${loading ? 'jiazai' : icon} size="sm"
        style=${styleMap({ color: item.iconColor || colors[icon] || 'var(--chat-file-doc-foreground)' })}></mai-icon>
      ${!options.disabled && item.removable !== false ? html`<button type="button" data-composer-remove
        class="mai-composer-attachment-remove" aria-label=${removeLabel} title=${removeLabel}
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
  return { element, update, destroy: () => { disposed = true; unsubscribe(); render(nothing, element); } };
}
