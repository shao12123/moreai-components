import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';

const COVER_INTERVAL = 1500;
const VIDEO_PATTERN = /\.(mp4|webm|mov)(?:[?#].*)?$/i;

/**
 * 灵感封面卡（284:160 封面 + 标题）。封面缺失时用标题兜底。
 *
 * 悬停 / 聚焦：多图逐张翻页、动图或视频开始播放、角标与收藏钮留在封面上。
 * 收藏钮只在 `favoritable` 时出现；点击只发 `favorite`，状态由页面写回 `favorited`。
 */
@customElement('mai-feed-cover')
export class MaiFeedCover extends MaiFeedCardBase {
  /** 主封面地址（同时也是多图的第一张与视频的 poster）。 */
  @property()
  cover = '';

  /** 额外图片地址，逗号分隔；和 cover 一起去重成翻页帧。 */
  @property()
  slides = '';

  /** 悬停播放的动图或视频地址（按 mp4 / webm / mov 后缀识别视频）。 */
  @property({ attribute: 'motion-src' })
  motionSrc = '';

  /** 动效触发：hover 悬停/聚焦播放，view 进入视口播放。 */
  @property()
  motion: 'hover' | 'view' = 'hover';

  /** 封面左上角角标文案。 */
  @property()
  badge = '';

  /** 是否显示收藏入口。 */
  @property({ type: Boolean, reflect: true })
  favoritable = false;

  /** 已收藏状态（受控）。 */
  @property({ type: Boolean, reflect: true })
  favorited = false;

  @state()
  private hovering = false;

  @state()
  private inView = false;

  @state()
  private frame = 0;

  @state()
  private failed: Set<string> = new Set();

  private timer: number | null = null;
  private observer: IntersectionObserver | null = null;
  private reducedMotion: MediaQueryList | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof window.matchMedia === 'function') {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    }
    if (typeof IntersectionObserver === 'function') {
      this.observer = new IntersectionObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (entry) this.inView = entry.isIntersecting;
      });
      this.observer.observe(this);
    }
  }

  override disconnectedCallback(): void {
    this.#stopTimer();
    this.observer?.disconnect();
    this.observer = null;
    super.disconnectedCallback();
  }

  protected override updated(): void {
    super.updated();
    this.#controlVideo();
    this.#syncTimer();
  }

  #allSlides(): string[] {
    const out: string[] = [];
    const push = (value: string): void => {
      const v = value.trim();
      if (v && !out.includes(v)) out.push(v);
    };
    push(this.cover);
    this.slides.split(',').forEach((s) => push(s));
    return out;
  }

  /** 还能显示出来的帧。 */
  #frames(): string[] {
    return this.#allSlides().filter((src) => !this.failed.has(src));
  }

  #currentSrc(): string {
    const frames = this.#frames();
    if (!frames.length) return '';
    const index = this.frame % frames.length;
    return frames[index] ?? '';
  }

  #active(): boolean {
    return this.motion === 'view' ? this.inView : this.hovering;
  }

  #motionActive(): boolean {
    if (!this.motionSrc || !this.#active()) return false;
    if (this.failed.has(this.motionSrc)) return false;
    if (this.reducedMotion?.matches) return false;
    return true;
  }

  #isVideo(src: string): boolean {
    return VIDEO_PATTERN.test(src);
  }

  #markFailed(src: string): void {
    if (this.failed.has(src)) return;
    this.failed = new Set(this.failed).add(src);
  }

  #controlVideo(): void {
    if (!this.#motionActive() || !this.#isVideo(this.motionSrc)) return;
    const video = this.querySelector<HTMLVideoElement>('video.mai-feed-cover__motion');
    if (!video || !video.paused) return;
    try {
      const result = video.play();
      if (result && typeof result.catch === 'function') result.catch(() => this.#markFailed(this.motionSrc));
    } catch {
      this.#markFailed(this.motionSrc);
    }
  }

  #stopTimer(): void {
    if (this.timer == null) return;
    window.clearInterval(this.timer);
    this.timer = null;
  }

  #syncTimer(): void {
    const should =
      this.#active() &&
      !this.#motionActive() &&
      !this.reducedMotion?.matches &&
      this.#frames().length > 1;
    if (!should) {
      this.#stopTimer();
      return;
    }
    if (this.timer != null) return;
    this.timer = window.setInterval(() => {
      const count = this.#frames().length;
      if (count < 2) return;
      this.frame = (this.frame + 1) % count;
    }, COVER_INTERVAL);
  }

  #beginHover(): void {
    this.hovering = true;
  }

  #endHover(): void {
    this.hovering = false;
    this.frame = 0;
  }

  #onFocus = (event: FocusEvent): void => {
    const target = event.target as Element | null;
    if (!target || typeof target.matches !== 'function' || !target.matches(':focus-visible')) return;
    this.hovering = true;
  };

  #onBlur = (): void => {
    this.hovering = false;
    this.frame = 0;
  };

  #onFrameError = (): void => {
    const src = this.#currentSrc();
    if (!src) return;
    this.#markFailed(src);
  };

  #onMotionError = (): void => {
    this.#markFailed(this.motionSrc);
  };

  #onMediaClick = (): void => {
    this.emit('activate');
  };

  #onTitleClick = (): void => {
    this.emit('activate');
  };

  #onFavorite = (event: Event): void => {
    event.stopPropagation();
    this.emit('favorite', { favorited: !this.favorited });
  };

  #titleText(): string {
    return this.heading || this.maiText('feed.untitled');
  }

  protected override render() {
    const title = this.#titleText();
    const frames = this.#frames();
    const src = this.#currentSrc();
    const active = this.#active();
    const motion = this.#motionActive();
    const preview = this.maiText('feed.preview', { title });
    const favLabel = this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite');
    const showDots = frames.length > 1 && !motion && active;
    return html`
      <article class="mai-feed-card mai-feed-cover">
        <div class="mai-feed-cover__frame">
          <button
            type="button"
            class="mai-feed-cover__media"
            aria-label=${preview}
            ?disabled=${this.disabled}
            @pointerenter=${this.#beginHover}
            @pointerleave=${this.#endHover}
            @focus=${this.#onFocus}
            @blur=${this.#onBlur}
            @click=${this.#onMediaClick}
          >
            ${motion
              ? this.#isVideo(this.motionSrc)
                ? html`<video
                    class="mai-feed-cover__motion"
                    src=${this.motionSrc}
                    poster=${this.cover || nothing}
                    muted
                    loop
                    playsinline
                    preload="metadata"
                    aria-hidden="true"
                    @error=${this.#onMotionError}
                  ></video>`
                : html`<img
                    class="mai-feed-cover__motion"
                    src=${this.motionSrc}
                    alt=""
                    @error=${this.#onMotionError}
                  />`
              : src
                ? html`<img
                    class="mai-feed-cover__img"
                    src=${src}
                    alt=""
                    @error=${this.#onFrameError}
                  />`
                : html`<span class="mai-feed-cover__fallback">${title}</span>`}
          </button>
          ${this.badge ? html`<span class="mai-feed-cover__badge">${this.badge}</span>` : nothing}
          ${this.favoritable
            ? html`<button
                type="button"
                class="mai-feed-cover__fav"
                aria-label=${favLabel}
                title=${favLabel}
                aria-pressed=${this.favorited ? 'true' : 'false'}
                ?disabled=${this.disabled}
                @click=${this.#onFavorite}
              >
                <mai-icon name=${this.favorited ? 'xingxingtianchong' : 'xingxing'}></mai-icon>
              </button>`
            : nothing}
          ${showDots
            ? html`<span class="mai-feed-cover__dots" aria-hidden="true">
                ${frames.map(
                  (_, index) =>
                    html`<span
                      class="mai-feed-cover__dot ${index === this.frame % frames.length ? 'is-on' : ''}"
                    ></span>`,
                )}
              </span>`
            : nothing}
        </div>
        <button
          type="button"
          class="mai-feed-cover__title"
          ?disabled=${this.disabled}
          @click=${this.#onTitleClick}
        >
          ${title}
        </button>
      </article>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-cover': MaiFeedCover;
  }
}
