import { html } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import '../../../../js/ai-face.js';

export type AvatarKind = 'face' | 'user' | 'static';
export type AvatarFaceState = 'idle' | 'thinking' | 'streaming' | 'done' | 'error';
export type AvatarSize = 'md' | 'lg';

const KINDS = new Set<AvatarKind>(['face', 'user', 'static']);
const FACE_STATES = new Set<AvatarFaceState>(['idle', 'thinking', 'streaming', 'done', 'error']);
const SIZES = new Set<AvatarSize>(['md', 'lg']);

type FaceApi = {
  renderInto: (
    container: Element,
    state?: string,
    opts?: { orbSrc?: string; hold?: boolean },
  ) => Element | null;
  setState: (el: Element | null, state: string, opts?: { hold?: boolean }) => void;
  orbSrc: string | null;
};

function faceApi(): FaceApi | null {
  const api = (globalThis as unknown as { MoreAIFace?: FaceApi }).MoreAIFace;
  return api || null;
}

/**
 * MOREAI 头像。对话 MoreAI 用动态脸（scheme=2）；用户用字标；画廊可用静态缩略。
 *
 * <mai-avatar></mai-avatar>
 * <mai-avatar state="thinking" label="MoreAI"></mai-avatar>
 * <mai-avatar kind="user">我</mai-avatar>
 * <mai-avatar kind="static" size="lg"></mai-avatar>
 *
 * `state` 仅 kind=face：idle / thinking / streaming / done / error。
 * `orb-src` 可指定气泡图；否则读 MoreAIFace.orbSrc。
 * 不做 scheme 1/3、浮层 drag；对话里禁止用字标/静态图冒充 MoreAI。
 */
@customElement('mai-avatar')
export class MaiAvatar extends MaiElement {
  /** 全局默认 orb；页面可 `MaiAvatar.orbSrc = '…/moreai-orb.png'` */
  static orbSrc = '';

  @property({ reflect: true })
  kind: AvatarKind = 'face';

  @property({ reflect: true })
  state: AvatarFaceState = 'idle';

  @property({ reflect: true })
  size: AvatarSize = 'md';

  /** 可选身份文案（如 MoreAI）；空则只渲染头像/字标 */
  @property()
  label = '';

  @property({ attribute: 'orb-src' })
  orbSrc = '';

  #faceEl: Element | null = null;

  protected override contentSelector(): string | null {
    return this.kind === 'user' ? '.mai-avatar__fallback' : null;
  }

  protected override updated(): void {
    super.updated();
    if (this.kind !== 'face') {
      this.#faceEl = null;
      return;
    }
    const host = this.querySelector('.mai-avatar__face-host');
    const api = faceApi();
    if (!host || !api) return;
    const orb = this.orbSrc.trim() || MaiAvatar.orbSrc || api.orbSrc || undefined;
    const faceState = FACE_STATES.has(this.state) ? this.state : 'idle';
    const faceOpts = { hold: true as const, ...(orb ? { orbSrc: orb } : {}) };
    if (!this.#faceEl || !host.contains(this.#faceEl)) {
      // hold：受控 state，done 跳完后仍停在 done，不自动回 idle
      this.#faceEl = api.renderInto(host, faceState, faceOpts);
    } else {
      api.setState(this.#faceEl, faceState, { hold: true });
    }
  }

  protected override render() {
    const kind = KINDS.has(this.kind) ? this.kind : 'face';
    const size = SIZES.has(this.size) ? this.size : 'md';
    const label = this.label.trim();
    const face = html`<span class="mai-avatar__face-host"></span>`;
    const user = html`<span class="avatar avatar-fallback mai-avatar__fallback" aria-hidden="true"></span>`;
    const thumb = html`<span
      class="avatar mai-avatar__static ${size === 'lg' ? 'avatar-lg' : ''}"
      role="img"
      aria-label=${this.maiText('avatar.label')}
    ></span>`;

    const mark = kind === 'user' ? user : kind === 'static' ? thumb : face;
    if (!label) return mark;
    return html`<span class="mai-avatar__row">${mark}<span class="mai-avatar__label">${label}</span></span>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-avatar': MaiAvatar;
  }
}
