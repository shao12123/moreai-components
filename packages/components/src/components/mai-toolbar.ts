import { nothing, type PropertyValues } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { LitElement } from 'lit';
import '../../../../js/sidebar.js';

export type ToolbarState = 'expanded' | 'collapsed';

const STATES = new Set<ToolbarState>(['expanded', 'collapsed']);

type PartialSources = Record<string, string> & {
  toolbar?: string;
  'toolbar-icons'?: string;
};

type PartialsGlobal = {
  root?: string;
  mountOne?: (host: Element) => Promise<Element | void>;
};

type SidebarGlobal = {
  init?: (sidebar: Element) => void;
  setCollapsed?: (sidebar: Element, collapsed: boolean) => void;
};

function partialRoot(): string {
  const partials = window.MoreAIPartials;
  if (partials?.root) return partials.root;
  const script = document.querySelector('script[src*="partials.js"]');
  if (script instanceof HTMLScriptElement && script.src) {
    return script.src.replace(/js\/partials\.js(?:\?.*)?$/, '');
  }
  const href = window.location.href;
  if (href.includes('/demos/') || href.includes('/templates/')) return new URL('../../', href).href;
  if (href.includes('/library/')) return new URL('../', href).href;
  return new URL('./', href).href;
}

function rewriteAssets(html: string): string {
  return html.split('__ROOT__/').join(partialRoot());
}

function ensureToolbarIcons(): void {
  if (document.getElementById('icon-AIzhushou')) return;
  const bag = window.MoreAIPartialSources;
  const svg = bag && typeof bag['toolbar-icons'] === 'string' ? bag['toolbar-icons'] : null;
  if (!svg) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = svg.trim();
  const node = wrap.firstElementChild;
  if (node) document.body.insertBefore(node, document.body.firstChild);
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

function toolbarHtml(): string | null {
  const bag = window.MoreAIPartialSources;
  if (!bag || typeof bag.toolbar !== 'string') return null;
  return rewriteAssets(bag.toolbar);
}

/**
 * 左侧工具栏。DOM 真源 `partials/toolbar.html`；交互 `js/sidebar.js`。
 * 页面仍需 `css/shell.css` +（建议）`js/partial-sources.js` 以注入侧栏树与图标。
 *
 * <mai-toolbar state="expanded"></mai-toolbar>
 * <mai-toolbar state="collapsed"></mai-toolbar>
 *
 * 宿主 `display: contents`，注入的 `aside.sidebar` 仍参与 `.app` flex。
 * 若作者已写 `[data-sidebar]` 子节点，只 init 并同步 `state`。
 */
@customElement('mai-toolbar')
export class MaiToolbar extends LitElement {
  @property({ reflect: true })
  state: ToolbarState = 'expanded';

  /** 单实例语言。空字符串继承全局。工具栏不重渲染，标签由侧栏脚本刷新。 */
  @property({
    reflect: true,
    converter: {
      fromAttribute: (value: string | null) => value ?? '',
      toAttribute: (value: string) => (value ? value : null),
    },
  })
  locale = '';

  #mounted = false;
  #mounting: Promise<void> | null = null;

  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    return this;
  }

  protected override render() {
    return nothing;
  }

  /** 仅首帧 render；避免 Lit 清空已注入的 partial 树 */
  protected override shouldUpdate(changed: PropertyValues<this>): boolean {
    if (this.hasUpdated && (changed.has('state') || changed.has('locale'))) {
      if (changed.has('locale')) {
        if (this.locale) this.setAttribute('locale', this.locale);
        else this.removeAttribute('locale');
      }
      void this.#whenMounted().then(() => this.#syncState());
    }
    return !this.hasUpdated;
  }

  protected override firstUpdated(): void {
    void this.#ensureMounted();
  }

  async #whenMounted(): Promise<void> {
    if (this.#mounted) return;
    if (this.#mounting) await this.#mounting;
  }

  #ensureMounted(): Promise<void> {
    if (this.#mounted) return Promise.resolve();
    if (this.#mounting) return this.#mounting;
    this.#mounting = this.#mount().finally(() => {
      this.#mounted = true;
      this.#mounting = null;
    });
    return this.#mounting;
  }

  async #mount(): Promise<void> {
    const existing = this.querySelector<HTMLElement>('[data-sidebar]');
    if (existing) {
      this.#initSidebar(existing);
      this.#syncStateOn(existing);
      return;
    }

    const partials = window.MoreAIPartials;
    if (partials && typeof partials.mountOne === 'function') {
      const host = document.createElement('div');
      host.setAttribute('data-partial', 'toolbar');
      host.setAttribute('data-partial-state', this.state);
      this.append(host);
      try {
        const root = await partials.mountOne(host);
        if (root instanceof HTMLElement) {
          this.#initSidebar(root);
          return;
        }
      } catch {
        host.remove();
      }
    }

    ensureToolbarIcons();
    const html = toolbarHtml();
    if (!html) return;

    const wrap = document.createElement('div');
    wrap.innerHTML = html.trim();
    const root = wrap.firstElementChild;
    if (!(root instanceof HTMLElement)) return;
    applyToolbarState(root, STATES.has(this.state) ? this.state : 'expanded');
    this.append(root);
    this.#initSidebar(root);
  }

  #initSidebar(sidebar: HTMLElement): void {
    const api = sidebarApi();
    if (api && typeof api.init === 'function') api.init(sidebar);
  }

  #syncState(): void {
    const sidebar = this.querySelector<HTMLElement>('[data-sidebar]');
    if (!sidebar) return;
    this.#syncStateOn(sidebar);
  }

  #syncStateOn(sidebar: HTMLElement): void {
    const state = STATES.has(this.state) ? this.state : 'expanded';
    const api = sidebarApi();
    if (api && typeof api.setCollapsed === 'function') {
      api.setCollapsed(sidebar, state === 'collapsed');
      return;
    }
    applyToolbarState(sidebar, state);
  }
}

declare global {
  interface Window {
    MoreAIPartialSources?: PartialSources;
    MoreAIPartials?: PartialsGlobal;
    MoreAISidebar?: SidebarGlobal;
  }
  interface HTMLElementTagNameMap {
    'mai-toolbar': MaiToolbar;
  }
}