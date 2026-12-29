import { html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { MaiFeedCardBase } from './mai-feed-card-base';
import { playFeedPreviewScroll, type FeedPreviewScroll } from './feed-preview-scroll';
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

  /** 对齐灵感社区工作类型；空值兼容既有用法，按 motion-src / slides 选择媒体或幻灯片。 */
  @property({ attribute: 'work-type' })
  workType: '' | 'doc-writing' | 'data-analysis' | 'ppt-making' | 'creative-design' | 'deep-research' = '';

  /** 详情分页可独立于列表封面；为空时复用 cover + slides。 */
  @property({ attribute: false })
  detailPages: readonly string[] = [];

  @property({ type: Boolean, attribute: 'preview-only' })
  previewOnly = false;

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
  private detailVideo: HTMLVideoElement | null = null;
  private detailVideoSource = '';
  private detailScroller: HTMLElement | null = null;
  private detailScrollKey = '';
  private detailScroll: FeedPreviewScroll | null = null;
  private detailScrollGeneration = 0;
  private detailFromScroll = false;
  private detailDrag: { id: number; x: number; left: number; page: number } | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('keydown', this.#onDetailKeys);
    this.#syncObserver();
    if (this.hasUpdated) this.#syncAutoMotion();
  }

  override disconnectedCallback(): void {
    this.removeEventListener('keydown', this.#onDetailKeys);
    this.#stopDetailVideo();
    this.#stopDetailScroll();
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
    this.#syncDetailVideo();
    this.#syncDetailScroll();
    this.#syncDetailSlides();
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

  #detailSlides(): string[] {
    return this.detailPages.length
      ? Array.from(new Set(this.detailPages.map(src => src.trim()).filter(Boolean)))
      : this.#allSlides();
  }

  #detailKind(): 'slides' | 'document' | 'wide' | 'media' {
    if (this.workType === 'doc-writing') return 'document';
    if (this.workType === 'data-analysis') return 'wide';
    if (this.workType === 'ppt-making') return 'slides';
    if (this.workType === 'creative-design' || this.workType === 'deep-research' || this.#motionUrl()) return 'media';
    return 'slides';
  }

  #badgeText(): string {
    return this.badge || (this.workType === 'data-analysis' ? this.maiText('feed.detail.demoData') : '');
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
    if (this.detailOpen) return false;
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
    const should = this.hovering && !this.detailOpen && this.#detailKind() === 'slides' && !this.#motionUrl() && this.#allSlides().length > 1;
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

  #stopDetailVideo(): void {
    this.detailVideo?.pause();
    this.detailVideo = null;
    this.detailVideoSource = '';
  }

  /** 详情使用独立播放器；只在打开或换源时播放，保留用户通过 controls 暂停的状态。 */
  #syncDetailVideo(): void {
    const video = this.detailOpen
      ? this.querySelector<HTMLVideoElement>('video.mai-feed-detail__video')
      : null;
    const source = video?.getAttribute('src') || '';
    if (video === this.detailVideo && source === this.detailVideoSource) return;
    this.#stopDetailVideo();
    if (!video) return;
    this.detailVideo = video;
    this.detailVideoSource = source;
    video.muted = true;
    try {
      const playing = video.play();
      if (playing && typeof playing.catch === 'function') void playing.catch(() => undefined);
    } catch {
      // 与前端一致：自动播放被拦截时保留封面，不打断详情。
    }
  }

  #stopDetailScroll(): void {
    this.detailScrollGeneration += 1;
    this.detailScroll?.stop();
    this.detailScroll = null;
    this.detailScroller = null;
    this.detailScrollKey = '';
  }

  #syncDetailScroll(): void {
    const node = this.detailOpen ? this.querySelector<HTMLElement>('.mai-feed-detail__document') : null;
    const kind = this.#detailKind();
    const key = node ? JSON.stringify([kind, this.#detailSlides()]) : '';
    if (node === this.detailScroller && key === this.detailScrollKey) return;
    this.#stopDetailScroll();
    if (!node || (kind !== 'document' && kind !== 'wide')) return;
    this.detailScroller = node;
    this.detailScrollKey = key;
    const generation = this.detailScrollGeneration;
    const dialog = this.querySelector('mai-dialog');
    void dialog?.updateComplete.then(() => {
      if (!this.detailOpen || !node.isConnected || generation !== this.detailScrollGeneration) return;
      this.detailScroll = playFeedPreviewScroll(node, kind);
    });
  }

  #onDocumentWheel = (event: WheelEvent): void => {
    this.detailScroll?.settle();
    event.stopPropagation();
  };

  #onDocumentPointer = (event: PointerEvent): void => {
    const node = event.currentTarget as HTMLElement;
    if (event.pointerType === 'touch' || event.clientX > node.getBoundingClientRect().right - 16) this.detailScroll?.settle();
  };

  #setDetailPage(page: number): void {
    this.detailPage = Math.max(0, Math.min(this.#detailSlides().length - 1, page));
  }

  #syncDetailSlides(): void {
    if (!this.detailOpen) { this.detailDrag = null; return; }
    const track = this.querySelector<HTMLElement>('.mai-feed-detail__slide-track');
    if (!track || this.detailDrag) return;
    const page = Math.min(this.detailPage, Math.max(0, this.#detailSlides().length - 1));
    if (this.detailFromScroll) this.detailFromScroll = false;
    else if (track.clientWidth > 0 && Math.abs(track.scrollLeft - page * track.clientWidth) > 1) {
      track.scrollLeft = page * track.clientWidth;
    }
    const strip = this.querySelector<HTMLElement>('.mai-feed-detail__thumbs');
    const thumb = strip?.children[page] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    const pad = 20;
    if (thumb.offsetLeft < strip.scrollLeft + pad) strip.scrollLeft = Math.max(0, thumb.offsetLeft - pad);
    else if (thumb.offsetLeft + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth - pad) {
      strip.scrollLeft = thumb.offsetLeft + thumb.offsetWidth - strip.clientWidth + pad;
    }
  }

  #onDetailSlideScroll = (event: Event): void => {
    if (this.detailDrag) return;
    const track = event.currentTarget as HTMLElement;
    if (!track.clientWidth) return;
    const page = Math.round(track.scrollLeft / track.clientWidth);
    if (page === this.detailPage) return;
    this.detailFromScroll = true;
    this.#setDetailPage(page);
  };

  #onDetailDragStart = (event: PointerEvent): void => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || this.#detailSlides().length < 2) return;
    const track = event.currentTarget as HTMLElement;
    this.detailDrag = { id: event.pointerId, x: event.clientX, left: track.scrollLeft, page: this.detailPage };
    track.setPointerCapture?.(event.pointerId);
    track.dataset.dragging = 'true';
  };

  #onDetailDragMove = (event: PointerEvent): void => {
    if (!this.detailDrag || this.detailDrag.id !== event.pointerId) return;
    (event.currentTarget as HTMLElement).scrollLeft = this.detailDrag.left + this.detailDrag.x - event.clientX;
  };

  #onDetailDragEnd = (event: PointerEvent): void => {
    const drag = this.detailDrag;
    if (!drag || drag.id !== event.pointerId) return;
    const track = event.currentTarget as HTMLElement;
    const delta = drag.x - event.clientX;
    const step = event.type === 'pointerup' && Math.abs(delta) >= 35 ? Math.sign(delta) : 0;
    this.detailDrag = null;
    delete track.dataset.dragging;
    if (track.hasPointerCapture?.(event.pointerId)) track.releasePointerCapture(event.pointerId);
    this.#setDetailPage(drag.page + step);
    this.#syncDetailSlides();
  };

  #onDetailKeys = (event: KeyboardEvent): void => {
    if (!this.detailOpen || event.defaultPrevented) return;
    const target = event.target as Element;
    if (!target.closest('mai-dialog') || target.closest('input,textarea,[contenteditable="true"]')) return;
    if (this.#detailKind() === 'document' || this.#detailKind() === 'wide') {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) this.detailScroll?.settle();
      return;
    }
    if (this.#detailKind() !== 'slides' || this.#detailSlides().length < 2) return;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? this.#detailSlides().length - 1
      : ['ArrowDown', 'ArrowRight'].includes(event.key) ? this.detailPage + 1
      : ['ArrowUp', 'ArrowLeft'].includes(event.key) ? this.detailPage - 1 : null;
    if (next == null) return;
    event.preventDefault();
    this.#setDetailPage(next);
  };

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
    const slides = this.#detailSlides();
    const page = Math.min(this.detailPage, Math.max(0, slides.length - 1));
    const motionSrc = this.#motionUrl();
    const kind = this.#detailKind();
    const document = kind === 'document' || kind === 'wide';
    const badge = this.#badgeText();
    return this.renderDetail({
      cover: true,
      media: html`<div class="mai-feed-detail__gallery mai-feed-detail__gallery--${kind}">
        <div class="mai-feed-detail__media">
          ${document && slides.length ? html`<div class="mai-feed-detail__document" tabindex="0"
            aria-label=${this.maiText('feed.preview', { title: this.#titleText() })}
            @wheel=${this.#onDocumentWheel} @pointerdown=${this.#onDocumentPointer}>
            <div class="mai-feed-detail__document-strip" style="opacity:0">
              ${slides.map(src => html`<img src=${src} alt="" decoding="async" />`)}
            </div>
          </div>` : kind === 'media' && motionSrc && this.#isVideo(motionSrc)
            ? html`<video class="mai-feed-detail__preview mai-feed-detail__video"
                src=${motionSrc} poster=${this.cover.trim() || nothing}
                autoplay muted .muted=${true} loop playsinline disablepictureinpicture preload="auto"
                aria-label=${this.maiText('feed.preview', { title: this.#titleText() })}
              ></video>`
            : kind === 'slides' && slides.length ? html`<div class="mai-feed-detail__slide-track"
                @scroll=${this.#onDetailSlideScroll} @pointerdown=${this.#onDetailDragStart}
                @pointermove=${this.#onDetailDragMove} @pointerup=${this.#onDetailDragEnd}
                @pointercancel=${this.#onDetailDragEnd} @lostpointercapture=${this.#onDetailDragEnd}>
                ${slides.map((src, index) => html`<div class="mai-feed-detail__slide">
                  ${Math.abs(index - page) <= 2 ? html`<img class="mai-feed-detail__slide-image ${index === page ? 'mai-feed-detail__preview' : ''}"
                    src=${src} alt=${this.maiText('feed.detail.page', { n: index + 1 })} draggable="false" decoding="async" />` : nothing}
                </div>`)}
              </div>` : kind === 'media' && (motionSrc || this.cover)
                ? html`<img class="mai-feed-detail__preview" src=${motionSrc || this.cover} alt=${this.#titleText()} />`
                : html`<div class="mai-feed-detail__placeholder">${this.#titleText()}</div>`}
          ${badge ? html`<span class="mai-feed-detail__badge">${badge}</span>` : nothing}
        </div>
        ${kind === 'slides' && slides.length ? html`<div class="mai-feed-detail__pages">
          ${page > 0 ? html`<button type="button" class="mai-feed-detail__nav mai-feed-detail__nav--prev"
            @click=${() => this.#setDetailPage(page - 1)} aria-label=${this.maiText('feed.detail.previous')}><mai-icon name="zuo"></mai-icon></button>` : nothing}
          ${page < slides.length - 1 ? html`<button type="button" class="mai-feed-detail__nav mai-feed-detail__nav--next"
            @click=${() => this.#setDetailPage(page + 1)} aria-label=${this.maiText('feed.detail.next')}><mai-icon name="you"></mai-icon></button>` : nothing}
          <div class="mai-feed-detail__thumbs">${slides.map((src, index) => html`<button type="button"
            aria-label=${this.maiText('feed.detail.page', { n: index + 1 })} aria-current=${index === page ? 'true' : nothing} aria-pressed=${index === page}
            @click=${() => this.#setDetailPage(index)}><span><img src=${src} alt="" loading=${Math.abs(index - page) <= 1 ? 'eager' : 'lazy'} /></span></button>`)}</div>
        </div>` : nothing}
      </div>`,
      tools: html`<div class="mai-feed-detail__cover-tools">
        ${this.favoritable ? html`<button type="button" class="mai-feed-detail__icon-action"
          aria-label=${this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite')}
          title=${this.maiText(this.favorited ? 'feed.favorited' : 'feed.favorite')}
          aria-pressed=${this.favorited} ?disabled=${this.disabled}
          @click=${this.#onFavorite}><mai-icon name=${this.favorited ? 'xingxingtianchong' : 'xingxing'}></mai-icon></button>` : nothing}
        ${this.downloadable ? html`<button type="button" class="mai-feed-detail__icon-action"
          aria-label=${this.maiText(`feed.detail.download.${this.downloadState}`)}
          title=${this.maiText(`feed.detail.download.${this.downloadState}`)}
          aria-busy=${this.downloadState === 'busy'}
          ?disabled=${this.disabled || this.downloadState === 'busy'}
          @click=${() => this.emit('download')}><mai-icon
            class=${this.downloadState === 'busy' ? 'is-spinning' : this.downloadState === 'success' ? 'is-success' : ''}
            name=${this.downloadState === 'busy' ? 'jiazai' : this.downloadState === 'success' ? 'xiaoyan-xiao' : 'xiazai'}
          ></mai-icon></button>` : nothing}
        </div>`,
      actions: this.detailAction(this.maiText(this.previewOnly ? 'feed.detail.previewOnly' : 'feed.detail.use'), () => this.emit('use'), this.disabled || this.previewOnly),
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
    const useSlides = this.#detailKind() === 'slides' && !motionSrc && count > 1;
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
          ${this.#badgeText() ? html`<span class="mai-feed-cover__badge">${this.#badgeText()}</span>` : nothing}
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
