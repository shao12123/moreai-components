import { nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { LitElement } from 'lit';
import '../../../../js/sidebar.js';
import { toolbarMarkup, toolbarIcons } from '../toolbar-resources';
import { subscribeLocale } from '../i18n';
import { openToolbarInlineRename, openToolbarDeleteDialog, type ToolbarItemInteraction } from '../toolbar-item-actions';
import type { ToolbarItemRef, ToolbarCollectionChangeDetail } from '../toolbar-data';
import { renderToolbarData, syncToolbarSelection, syncToolbarGroups, syncToolbarText, type ToolbarData, type ToolbarNavigateDetail, type ToolbarActionDetail, type ToolbarStateChangeDetail, type ToolbarGroupChangeDetail } from '../toolbar-data';
export type { ToolbarData, ToolbarItem, ToolbarNavItem, ToolbarProject, ToolbarCollection, ToolbarAction, ToolbarSection, ToolbarNavigateDetail, ToolbarActionDetail, ToolbarStateChangeDetail, ToolbarGroupChangeDetail, ToolbarBuiltinAction, ToolbarBuiltinActionConfig, ToolbarItemAction, ToolbarItemRef, ToolbarRenameDetail, ToolbarDeleteDetail, ToolbarShortcut, ToolbarCollectionChangeDetail } from '../toolbar-data';

export type ToolbarState = 'expanded' | 'collapsed';

const STATES = new Set<ToolbarState>(['expanded', 'collapsed']);

type SidebarGlobal = {
  init?: (sidebar: Element) => void;
  setCollapsed?: (sidebar: Element, collapsed: boolean) => void;
  destroy?: (sidebar: Element) => void;
  closeUserMenus?: (sidebar: Element) => void;
};

function ensureToolbarIcons(): void {
  const source = toolbarIcons;
  const template = document.createElement('template');
  template.innerHTML = source;
  let sprite: Element | null = document.getElementById('mai-toolbar-icons');
  for (const symbol of template.content.querySelectorAll('symbol[id]')) {
    if (document.getElementById(symbol.id)) continue;
    if (!sprite) {
      sprite = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      sprite.id = 'mai-toolbar-icons';
      sprite.setAttribute('aria-hidden', 'true');
      sprite.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
      document.body.prepend(sprite);
    }
    sprite.append(symbol);
  }
}

function chromeText(key: string, fallback: string, el: Element): string {
  const api = (globalThis as { __MAI_I18N__?: { t?: (key: string, params?: unknown, locale?: string) => string } })
    .__MAI_I18N__;
  const host = el.closest('[locale]');
  const override = host?.getAttribute('locale')?.trim() || '';
  const text = override ? api?.t?.(key, undefined, override) : api?.t?.(key);
  return text && text !== key ? text : fallback;
}

function applyToolbarState(sidebar: HTMLElement, state: ToolbarState): void {
  const collapsed = state === 'collapsed';
  sidebar.classList.toggle('is-collapsed', collapsed);
  sidebar.setAttribute('data-state', state);
  if (!collapsed) sidebar.classList.remove('is-hover');
  const expand = sidebar.querySelector<HTMLElement>('[data-sidebar-expand]');
  const collapse = sidebar.querySelector<HTMLElement>('[data-sidebar-collapse]');
  const org = sidebar.querySelector<HTMLElement>('[data-sidebar-org]');
  if (expand) expand.hidden = !collapsed;
  if (collapse) collapse.hidden = collapsed;
  if (org) {
    org.setAttribute('aria-label', collapsed ? chromeText('sidebar.expand', '展开侧栏', sidebar) : chromeText('sidebar.org', '组织', sidebar));
  }
}

function sidebarApi(): SidebarGlobal | undefined {
  return window.MoreAISidebar;
}

/**
 * 左侧工具栏。DOM 真源 `partials/toolbar.html`；交互 `js/sidebar.js`。
 * 结构、图标与插图随组件打包；页面只加载统一的 tokens、ui.css 与组件入口。
 *
 * <mai-toolbar state="expanded"></mai-toolbar>
 * <mai-toolbar state="collapsed"></mai-toolbar>
 *
 * 宿主 `display: contents`，注入的 `aside.sidebar` 仍参与 `.app` flex。
 * 所有业务内容由 data 提供；未提供数据时保留项目、最近和账户区域，展示空态。
 */
@customElement('mai-toolbar')
export class MaiToolbar extends LitElement {
  @property({ reflect: true }) state: ToolbarState = 'expanded';
  /** Host-owned content. No fixtures, storage or routing are bundled. */
  @property({ attribute: false }) data?: ToolbarData;
  @property({ attribute: 'active-id', reflect: true }) activeId = '';
  /** Stable host-owned footer node, e.g. a React portal for check-in or billing. */
  @property({ attribute: false }) footerContent?: HTMLElement;
  /** Stable host-owned top region, e.g. desktop window controls. */
  @property({ attribute: false }) headerContent?: HTMLElement;
  /** Omit to let the toolbar keep group expansion locally. */
  @property({ attribute: false }) expandedGroups?: readonly string[];
  @property({ reflect: true }) locale = '';

  #sidebar: HTMLElement | null = null;
  #unsubscribe?: () => void;
  #localeChanged = false;
  #itemInteraction?: ToolbarItemInteraction;
  #expandedCollections = new Set<string>();
  #collectionsChanged = false;
  #scrollToCollection?: string;
  #collectionFocus?: { section: string; trigger: HTMLElement };

  protected override createRenderRoot(): HTMLElement { return this; }
  protected override render() { return nothing; }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('click', this.#onClick, true);
    this.addEventListener('sidebar-state-change', this.#onState);
    this.addEventListener('sidebar-group-change', this.#onGroup);
    this.#unsubscribe ??= subscribeLocale(() => { if (!this.locale) { this.#localeChanged = true; this.requestUpdate(); } });
    if (this.hasUpdated) this.requestUpdate();
  }
  override disconnectedCallback(): void {
    this.removeEventListener('click', this.#onClick, true);
    this.removeEventListener('sidebar-state-change', this.#onState);
    this.removeEventListener('sidebar-group-change', this.#onGroup);
    this.#unsubscribe?.(); this.#unsubscribe = undefined;
    this.#itemInteraction?.close(); this.#itemInteraction = undefined;
    if (this.#sidebar) sidebarApi()?.destroy?.(this.#sidebar);
    super.disconnectedCallback();
  }
  protected override updated(changed: PropertyValues<this>): void {
    const fresh = !this.#sidebar;
    if (fresh) {
      ensureToolbarIcons();
      this.querySelector('[data-sidebar]')?.remove();
      const template = document.createElement('template');
      template.innerHTML = toolbarMarkup.trim();
      this.#sidebar = template.content.firstElementChild as HTMLElement;
      applyToolbarState(this.#sidebar, STATES.has(this.state) ? this.state : 'expanded');
      this.#sidebar.setAttribute('data-toolbar-managed', '');
    }
    const sidebar = this.#sidebar!;
    if (fresh || changed.has('data') || changed.has('footerContent') || changed.has('headerContent') || this.#collectionsChanged) {
      this.#itemInteraction?.beforeRender?.();
      renderToolbarData(sidebar, this.data ?? { navigation: [] }, {
        activeId: this.activeId, expandedGroups: this.expandedGroups, expandedCollections: this.#expandedCollections, headerContent: this.headerContent, footerContent: this.footerContent,
        text: (key, fallback) => chromeText(key, fallback, this),
      });
      sidebar.dispatchEvent(new Event('sidebar-projects-changed'));
      sidebar.dispatchEvent(new Event('sidebar-history-changed'));
    } else {
      if (changed.has('locale') || this.#localeChanged) {
        syncToolbarText(sidebar, this.data ?? { navigation: [] }, (key, fallback) => chromeText(key, fallback, this));
        sidebar.dispatchEvent(new Event('sidebar-projects-changed'));
        sidebar.dispatchEvent(new Event('sidebar-history-changed'));
      }
      if (changed.has('activeId')) {
        syncToolbarSelection(sidebar, this.activeId);
        sidebar.dispatchEvent(new Event('sidebar-projects-changed'));
        sidebar.dispatchEvent(new Event('sidebar-history-changed'));
      }
      if (changed.has('expandedGroups')) syncToolbarGroups(sidebar, this.expandedGroups);
    }
    this.#localeChanged = false; this.#collectionsChanged = false;
    if (sidebar.parentElement !== this) this.append(sidebar);
    if (changed.has('state') && !fresh) this.#syncState();
    sidebarApi()?.init?.(sidebar);
    if (changed.has('locale')) this.#syncState();
    this.#itemInteraction?.refresh();
    if (this.#collectionFocus) {
      const { section, trigger } = this.#collectionFocus; this.#collectionFocus = undefined;
      if (document.activeElement === trigger || document.activeElement === document.body) {
        const target = sidebar.querySelector<HTMLElement>(`[data-toolbar-collection-toggle="${section}"]`) ?? sidebar.querySelector<HTMLElement>(`[data-toolbar-group="${section}"] [data-nav-group-toggle]`);
        target?.focus({ preventScroll: true });
      }
    }
    if (this.#scrollToCollection) {
      const section = this.#scrollToCollection;this.#scrollToCollection = undefined;
      const group = sidebar.querySelector<HTMLElement>(`[data-toolbar-group="${section}"]`);
      const nav = sidebar.querySelector('nav');
      if (group?.dataset.collectionExpanded === 'true' && group.classList.contains('has-sticky-header') && nav) {
        nav.scrollTop += group.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      }
    }
  }

  /** Close account, mobile and item-action panels, for example after a router transition. */
  closePanels(): void {
    this.#itemInteraction?.close(); this.#itemInteraction = undefined;
    const sidebar = this.#sidebar;
    if (!sidebar) return;
    sidebarApi()?.closeUserMenus?.(sidebar);
    sidebar.querySelectorAll<HTMLDialogElement>('.sidebar-sheet[open]').forEach(panel => panel.close());
    this.#closeItemMenus();
    sidebar.dispatchEvent(new Event('sidebar-projects-changed'));
    sidebar.dispatchEvent(new Event('sidebar-history-changed'));
  }

  #closeItemMenus(): void {
    this.#sidebar?.querySelectorAll<HTMLElement>('[popover]').forEach(panel => {
      if (panel.matches(':popover-open')) panel.hidePopover();
      panel.hidden = true;
    });
  }

  #syncState(): void {
    if (!this.#sidebar) return;
    const state = STATES.has(this.state) ? this.state : 'expanded';
    if (sidebarApi()?.setCollapsed) sidebarApi()!.setCollapsed!(this.#sidebar, state === 'collapsed');
    else applyToolbarState(this.#sidebar, state);
  }
  #emit<T>(name: string, detail: T, cancelable = false) {
    return this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true, cancelable }));
  }
  #onState = (event: Event) => {
    if (!(event instanceof CustomEvent) || event.target !== this.#sidebar) return;
    event.stopPropagation();
    const detail = event.detail as ToolbarStateChangeDetail;
    this.#emit('state-change', detail);
  };
  #onGroup = (event: Event) => {
    if (!(event instanceof CustomEvent) || !(event.target instanceof Element) || event.target.closest('mai-toolbar') !== this) return;
    event.stopPropagation();
    const groups = [...this.querySelectorAll<HTMLElement>('[data-toolbar-group]:not(.is-closed)')].map(group => group.dataset.toolbarGroup!);
    if (this.expandedGroups !== undefined) this.expandedGroups = groups;
    this.#emit<ToolbarGroupChangeDetail>('group-change', { id: event.detail.id, expanded: event.detail.expanded, expandedGroups: groups });
  };
  #onClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || event.target.closest('mai-toolbar') !== this) return;
    const collection = event.target.closest<HTMLButtonElement>('[data-toolbar-collection-toggle]');
    if (collection) {
      event.preventDefault();event.stopPropagation();
      const section = collection.dataset.toolbarCollectionToggle as 'projects' | 'recent';
      const expanded = collection.dataset.expandCollection === 'true';
      if (!this.#emit<ToolbarCollectionChangeDetail>('collection-change', { section, expanded }, true)) return;
      if (document.activeElement === collection) this.#collectionFocus = { section, trigger: collection };
      if (this.data?.[section]?.expanded === undefined) {
        if (expanded) this.#expandedCollections.add(section); else this.#expandedCollections.delete(section);
        this.#collectionsChanged = true;this.requestUpdate();
      }
      if (expanded) this.#scrollToCollection = section;
      return;
    }
    const more = event.target.closest<HTMLButtonElement>('[data-toolbar-more]');
    if (more) {
      event.preventDefault(); event.stopPropagation(); if (more.disabled) return;
      const panel = more.nextElementSibling as HTMLElement;
      if (panel.matches(':popover-open')) { panel.hidePopover(); return; }
      panel.hidden = false; panel.showPopover();
      const box = more.getBoundingClientRect();
      panel.style.left = Math.max(8, Math.min(box.left, innerWidth - panel.offsetWidth - 8)) + 'px';
      panel.style.top = (box.bottom + panel.offsetHeight + 8 > innerHeight ? Math.max(8, box.top - panel.offsetHeight) : box.bottom) + 'px';
      panel.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus(); return;
    }
    const node = event.target.closest<HTMLElement>('[data-toolbar-request]');
    if (!node) return;
    if (node.hasAttribute('disabled') || node.closest('[aria-disabled="true"]')) { event.preventDefault(); event.stopPropagation(); return; }
    // In collapsed desktop layout the organization button remains the existing expand control.
    if (node.hasAttribute('data-sidebar-org') && this.#sidebar?.classList.contains('is-collapsed')) return;
    event.preventDefault();
    if (node.dataset.toolbarBuiltin) {
      event.stopPropagation();
      const ref: ToolbarItemRef = { id: node.dataset.toolbarOwner!, section: node.dataset.toolbarSection as ToolbarItemRef['section'] };
      if (node.dataset.toolbarProject) ref.projectId = node.dataset.toolbarProject;
      const anchor = node.closest('.sidebar-recent-menu')?.previousElementSibling as HTMLElement || node;
      if (node.dataset.toolbarBuiltin === 'rename') {
        this.#itemInteraction?.close(); this.#closeItemMenus();
        this.#itemInteraction = openToolbarInlineRename(this, ref, (key, fallback) => chromeText(key, fallback, this));
      } else {
        this.closePanels();
        this.#itemInteraction = openToolbarDeleteDialog(this, ref, (key, fallback) => chromeText(key, fallback, this), anchor);
      }
      return;
    }
    if (node.dataset.toolbarRequest === 'navigate') {
      const detail: ToolbarNavigateDetail = { id: node.dataset.toolbarId!, section: node.dataset.toolbarSection as ToolbarNavigateDetail['section'] };
      if (node.dataset.toolbarHref) detail.href = node.dataset.toolbarHref;
      if (node.dataset.toolbarProject) detail.projectId = node.dataset.toolbarProject;
      if (this.#emit('navigate', detail, true)) this.closePanels();
    } else {
      const detail: ToolbarActionDetail = { action: node.dataset.toolbarId!, section: node.dataset.toolbarSection as ToolbarActionDetail['section'], anchor: node };
      if (node.dataset.toolbarOwner) detail.id = node.dataset.toolbarOwner;
      if (node.dataset.toolbarProject) detail.projectId = node.dataset.toolbarProject;
      if (node.dataset.toolbarValue !== undefined) detail.value = node.dataset.toolbarValue;
      if (this.#emit('action', detail, true)) this.closePanels();
    }
  };
}

declare global {
  interface Window {
    MoreAISidebar?: SidebarGlobal;
  }
  interface HTMLElementTagNameMap {
    'mai-toolbar': MaiToolbar;
  }
}
