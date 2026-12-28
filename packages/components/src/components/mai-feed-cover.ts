import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import './mai-icon';

/** 多图悬停翻页间隔（与前端 PptSlideTrack 的 AUTOPLAY_MS 一致）。 */
const COVER_INTERVAL = 1400;
const VIDEO_PATTERN = /\.(mp4|webm|mov)(?:[?#].*)?$/i;
const GIF_PATTERN = /\.gif(?:[?#].*)?$/i;
const MP4_PATTERN = /\.mp4(?:[?#].*)?$/i;
const MOTION_URL_PATTERN = /\.(gif|mp4)(?:[?#].*)?$/i;
const COVER_SIBLING_PATTERN = /\/cover(?:\.jpe?g)?$/i;

function urlPath(url: string): string {
  return url.trim().split(/[?#]/, 1)[0] ?? '';
}

/**
 * 自动探测动效时的候选地址（纯函数，等价于前端 templateGifCandidates）。
 *
 * 顺序：cover / slides 里显式声明的 mp4 → cover 同目录的 cover.mp4、cover.gif → 显式声明的 gif。
 * 去重后只保留 .mp4 / .gif。
 */
export function feedCoverMotionCandidates(cover: string, slides: readonly string[] = []): string[] {
  const declared = [cover, ...slides].map(urlPath).filter(Boolean);
  const out: string[] = [];
  const push = (value: string): void => {
    const path = urlPath(value);
    if (!MOTION_URL_PATTERN.test(path)) return;
    if (out.some((item) => urlPath(item) === path)) return;
    out.push(value);
  };
  declared.filter((path) => MP4_PATTERN.test(path)).forEach(push);
  const coverSrc = cover.trim();
  const coverPath = urlPath(coverSrc);
  if (coverSrc && COVER_SIBLING_PATTERN.test(coverPath)) {
    const query = coverSrc.slice(coverPath.length);
    push(coverPath.replace(COVER_SIBLING_PATTERN, '/cover.mp4') + query);
    push(coverPath.replace(COVER_SIBLING_PATTERN, '/cover.gif') + query);
  }
  declared.filter((path) => GIF_PATTERN.test(path)).forEach(push);
  return out;
}

function payloadLooksLikeGif(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  );
}

function payloadLooksLikeMp4(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  );
}

/**
 * 用 Range 请求探测一个地址是否是真实的 GIF / MP4（等价于前端 urlLooksLikeMotion）。
 *
 * 先看 Content-Type，再看文件头；请求失败、非 2xx 或内容不是动图/视频时返回 false。
 */
export async function probeFeedCoverMotion(url: string): Promise<boolean> {
  const src = url.trim();
  if (!src || typeof fetch !== 'function') return false;
  try {
    const response = await fetch(src, { headers: { Range: 'bytes=0-15' } });
    if (!response.ok) return false;
    const type = response.headers?.get?.('content-type')?.toLowerCase() ?? '';
    const bytes = new Uint8Array(await response.arrayBuffer());
    const gif = type.includes('image/gif') || payloadLooksLikeGif(bytes);
    const mp4 = type.includes('video/mp4') || payloadLooksLikeMp4(bytes);
    return gif || mp4;
  } catch {
    return false;
  }
}

/**
 * 灵感封面卡（284:160 封面 + 标题），对齐前端 PptTemplateCard 的交互与样式。
 *
 * - 多图：仅悬停时每 1.4s 横滑一页，离开复位；无翻页圆点，键盘聚焦不触发翻页。
 * - 动效：进入视口或悬停播放 GIF / MP4；`motion-auto` 自动探测，`motion-src` 显式指定。
 * - `surface`：`chat`（默认，阈值 0.55，封面 / 多图悬停上浮）与 `inspire`（阈值 0.35，不上浮）。
 * - 收藏钮：`favoritable` 时出现，未收藏仅悬停或键盘聚焦时显示，点击只发 `favorite`，状态由页面写回。
 * - 静态封面加载失败不做替换或标题兜底（与前端一致）；仅缺封面时用标题兜底。
 */
@customElement('mai-feed-cover')
export class MaiFeedCover extends MaiFeedCardBase {
  /** 主封面地址（多图的第一张、动图的静帧、视频的 poster）。 */
  @property()
  cover = '';

  /**
   * 额外图片地址，和 cover 一起去重成翻页帧。HTML 属性用逗号分隔；
   * JS 也可直接传 URL 数组（`data:` URI 自带逗号时必须用数组）。
   */
  @property()
  slides: string | readonly string[] = '';

  /** 显式动效地址（GIF 或 mp4 / webm / mov 视频）；优先于 `motion-auto`。 */
  @property({ attribute: 'motion-src' })
  motionSrc = '';

  /** 动效触发：`hover` 仅悬停播放，`view` 进入视口或悬停播放（默认，同前端）。 */
  @property()
  motion: 'hover' | 'view' = 'view';

  /** 按 cover / slides 自动探测 GIF / MP4（前端创意、研究卡的默认能力）。 */
  @property({ type: Boolean, attribute: 'motion-auto', reflect: true })
  motionAuto = false;

  /** 卡片所在场景：`chat` 阈值 0.55 且悬停上浮；`inspire` 阈值 0.35 且不上浮。 */
  @property()
  surface: 'chat' | 'inspire' = 'chat';

  /** 封面左下角角标文案（前端仅数据卡显示「演示数据」，由调用方决定是否传入）。 */
  @property()
  badge = '';

  /** 是否显示收藏入口。 */
  @property({ type: Boolean, reflect: true })
  favoritable = false;

  /** 已收藏状态（受控）。 */
  @property({ type: Boolean, reflect: true })
  favorited = false;

  @property({ type: Boolean, reflect: true })
  downloadable = false;

  @property({ attribute: 'download-state', reflect: true })
  downloadState: 'idle' | 'busy' | 'success' = 'idle';

  @state()
  private detailPage = 0;

  @state()
  private hovering = false;

  @state()
  private inView = false;

  @state()
  private frame = 0;

  @state()
  private sliding = false;

  @state()
  private autoMotion = '';

  private timer: number | null = null;
  private observer: IntersectionObserver | null = null;
  private observedThreshold: number | null = null;
  private probeToken = 0;
  private probeKey = '';

  override connectedCallback(): void {
    super.connectedCallback();
    this.#syncObserver();
    if (this.hasUpdated) this.#syncAutoMotion();
  }

  override disconnectedCallback(): void {
    this.#stopTimer();
    this.probeToken += 1;
    if (!this.autoMotion) this.probeKey = '';
    this.observer?.disconnect();
    this.observer = null;
    this.observedThreshold = null;
    this.inView = false;
    super.disconnectedCallback();
  }

  protected override updated(): void {
    super.updated();
    const count = this.#allSlides().length;
    if (count > 0 && this.frame >= count) {
      this.frame = 0;
      this.sliding = false;
    }
    this.#syncObserver();
    this.#syncAutoMotion();
    this.#syncVideo();
    this.#syncTimer();
  }

  #extraSlides(): string[] {
    const value = this.slides;
    const items = Array.isArray(value) ? value : String(value ?? '').split(',');
    return items.map((item) => String(item).trim()).filter(Boolean);
  }

  #allSlides(): string[] {
    const out: string[] = [];
    const push = (value: string): void => {
      const v = value.trim();
      if (v && !out.includes(v)) out.push(v);
    };
    push(this.cover);
    this.#extraSlides().forEach(push);
    return out;
  }

  /** 实际使用的动效地址：显式 motion-src 优先，否则用自动探测结果。 */
  #motionUrl(): string {
    const explicit = this.motionSrc.trim();
    if (explicit) return explicit;
    return this.autoMotion;
  }

  #isVideo(src: string): boolean {
    return VIDEO_PATTERN.test(src);
  }

  #motionPlaying(): boolean {
    const src = this.#motionUrl();
    if (!src) return false;
    return this.motion === 'view' ? this.inView || this.hovering : this.hovering;
  }

  #threshold(): number {
    return this.surface === 'inspire' ? 0.35 : 0.55;
  }

  #syncObserver(): void {
    if (typeof IntersectionObserver !== 'function') return;
    const threshold = this.#threshold();
    if (this.observer && this.observedThreshold === threshold) return;
    this.observer?.disconnect();
    this.observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (entry) this.inView = entry.isIntersecting;
      },
      { threshold },
    );
    this.observedThreshold = threshold;
    this.observer.observe(this);
  }

  #syncAutoMotion(): void {
    const slidesKey = Array.isArray(this.slides) ? this.slides.join('\n') : this.slides;
    const key = this.motionAuto && !this.motionSrc.trim() ? `${this.cover}|${slidesKey}` : '';
    if (key === this.probeKey) return;
    this.probeToken += 1;
    this.probeKey = key;
    if (this.autoMotion) this.autoMotion = '';
    if (!key) return;
    const candidates = feedCoverMotionCandidates(this.cover, this.#extraSlides());
    if (!candidates.length) return;
    const token = this.probeToken;
    void (async () => {
      for (const candidate of candidates) {
        const ok = await probeFeedCoverMotion(candidate);
        if (token !== this.probeToken) return;
        if (ok) {
          this.autoMotion = candidate;
          break;
        }
      }
    })();
  }

  #stopTimer(): void {
    if (this.timer == null) return;
    window.clearInterval(this.timer);
    this.timer = null;
  }

  #syncTimer(): void {
    const should = this.hovering && !this.#motionUrl() && this.#allSlides().length > 1;
    if (!should) {
      this.#stopTimer();
      return;
    }
    if (this.timer != null) return;
    this.timer = window.setInterval(() => {
      const count = this.#allSlides().length;
      if (count < 2) return;
      const next = (this.frame + 1) % count;
      // 从最后一页回到第一页时瞬时归位，其余页平滑横滑。
      this.sliding = next !== 0;
      this.frame = next;
    }, COVER_INTERVAL);
  }

  #syncVideo(): void {
    const video = this.querySelector<HTMLVideoElement>('video.mai-feed-cover__motion');
    if (!video) return;
    if (this.#motionPlaying()) {
      if (!video.paused) return;
      try {
        const result = video.play();
        if (result && typeof result.catch === 'function') void result.catch(() => undefined);
      } catch {
        // 前端同样吞掉 play 失败，保留静帧。
      }
      return;
    }
    if (!video.paused) video.pause();
  }

  #beginHover = (): void => {
    this.hovering = true;
  };

  #endHover = (): void => {
    this.hovering = false;
    this.frame = 0;
    this.sliding = false;
  };

  #onMediaClick = (): void => {
    this.activateDetail();
  };

  #onTitleClick = (): void => {
    this.activateDetail();
  };

  #onFavorite = (event: Event): void => {
    event.stopPropagation();
    this.emit('favorite', { favorited: !this.favorited });
  };

  #titleText(): string {
    return this.heading || this.maiText('feed.untitled');
  }

  #near(index: number, center: number, count: number): boolean {
    const raw = Math.abs(index - center);
    const distance = Math.min(raw, count - raw);
    return distance <= 1;
  }

  #lift(): boolean {
    if (this.surface !== 'chat') return false;
    return !this.#motionUrl();
  }

  override showDetail(): void {
    if (!this.detailOpen) this.detailPage = 0;
    super.showDetail();
  }

  private renderCardDetail() {
    const slides = this.#allSlides();
    const page = Math.min(this.detailPage, Math.max(0, slides.length - 1));
    return this.renderDetail({
      media: slides.length ? html`<div class="mai-feed-detail__gallery">
        <img class="mai-feed-detail__preview" src=${slides[page]} alt=${this.#titleText()} />
        ${slides.length > 1 ? html`<div class="mai-feed-detail__pages">
          <button type="button" ?disabled=${page === 0} @click=${() => { this.detailPage = page - 1; }}
            aria-label=${this.maiText('feed.detail.previous')}><mai-icon name="zuo"></mai-icon></button>
          <span aria-live="polite">${page + 1} / ${slides.length}</span>
          <button type="button" ?disabled=${page === slides.length - 1} @click=${() => { this.detailPage = page + 1; }}
            aria-label=${this.maiText('feed.detail.next')}><mai-icon name="you"></mai-icon></button>
        </div><div class="mai-feed-detail__thumbs">${slides.map((src, index) => html`<button type="button"
          aria-label=${this.maiText('feed.detail.page', { n: index + 1 })} aria-pressed=${index === page}
          @click=${() => { this.detailPage = index; }}><img src=${src} alt="" loading="lazy" /></button>`)}</div>` : nothing}
      </div>` : nothing,
      actions: html`<div class="mai-feed-detail__cover-tools">
        ${this.favoritable ? html`<button type="button" class="mai-feed-detail__icon-action"
          aria-label=${this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite')}
          title=${this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite')}
          aria-pressed=${this.favorited} ?disabled=${this.disabled}
          @click=${this.#onFavorite}><mai-icon name=${this.favorited ? 'xingxingtianchong' : 'xingxing'}></mai-icon></button>` : nothing}
        ${this.downloadable ? html`<button type="button" class="mai-feed-detail__icon-action"
          aria-label=${this.maiText(`feed.detail.download.${this.downloadState}`)}
          title=${this.maiText(`feed.detail.download.${this.downloadState}`)}
          ?disabled=${this.disabled || this.downloadState === 'busy'}
          @click=${() => this.emit('download')}><mai-icon
            name=${this.downloadState === 'busy' ? 'jiazai' : this.downloadState === 'success' ? 'xiaoyan-xiao' : 'xiazai'}
          ></mai-icon></button>` : nothing}
        </div>
        ${this.detailAction(this.maiText('feed.detail.use'), () => this.emit('use'))}`,
    });
  }

  protected override render() {
    const title = this.#titleText();
    const all = this.#allSlides();
    const count = all.length;
    const index = count ? this.frame % count : 0;
    const motionSrc = this.#motionUrl();
    const playing = motionSrc ? this.#motionPlaying() : false;
    const videoMotion = motionSrc ? this.#isVideo(motionSrc) : false;
    const coverSrc = this.cover.trim();
    const useSlides = !motionSrc && count > 1;
    const preview = this.maiText('feed.preview', { title });
    const favLabel = this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite');
    const showStill = Boolean(motionSrc && coverSrc);
    const fallback = !motionSrc && !useSlides && !coverSrc;
    return html`
      <article
        class="mai-feed-card mai-feed-cover ${this.#lift() ? 'mai-feed-cover--lift' : ''}"
      >
        <div
          class="mai-feed-cover__frame"
          title=${this.surface === 'inspire' ? nothing : title}
          @pointerenter=${this.#beginHover}
          @pointerleave=${this.#endHover}
        >
          <button
            type="button"
            class="mai-feed-cover__media"
            aria-label=${preview}
            ?disabled=${this.disabled}
            @click=${this.#onMediaClick}
          >
            ${motionSrc
              ? html`
                  ${showStill
                    ? html`<img
                        class="mai-feed-cover__img"
                        src=${coverSrc}
                        alt=""
                        draggable="false"
                        decoding="async"
                      />`
                    : nothing}
                  ${videoMotion
                    ? html`<video
                        class="mai-feed-cover__motion ${playing ? 'is-playing' : ''}"
                        src=${motionSrc}
                        poster=${coverSrc || nothing}
                        muted
                        loop
                        playsinline
                        preload=${playing ? 'auto' : 'metadata'}
                        disablepictureinpicture
                        aria-hidden="true"
                      ></video>`
                    : playing
                      ? html`<img
                          class="mai-feed-cover__motion"
                          src=${motionSrc}
                          alt=""
                          draggable="false"
                          decoding="async"
                        />`
                      : nothing}
                `
              : useSlides
                ? html`<div
                    class="mai-feed-cover__track ${this.sliding ? 'is-animating' : ''}"
                    style="transform: translateX(-${index * 100}%)"
                  >
                    ${all.map(
                      (src, slide) => html`
                        <div class="mai-feed-cover__slide">
                          ${this.#near(slide, index, count)
                            ? html`<img
                                class="mai-feed-cover__img"
                                src=${src}
                                alt=""
                                draggable="false"
                                decoding="async"
                              />`
                            : nothing}
                        </div>
                      `,
                    )}
                  </div>`
                : coverSrc
                  ? html`<img
                      class="mai-feed-cover__img mai-feed-cover__img--top"
                      src=${coverSrc}
                      alt=""
                      draggable="false"
                      decoding="async"
                    />`
                  : fallback
                    ? html`<span class="mai-feed-cover__fallback">${title}</span>`
                    : nothing}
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
        </div>
        <button
          type="button"
          class="mai-feed-cover__title"
          title=${title}
          ?disabled=${this.disabled}
          @click=${this.#onTitleClick}
        >
          ${title}
        </button>
      </article>
      ${this.renderCardDetail()}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-feed-cover': MaiFeedCover;
  }
}
