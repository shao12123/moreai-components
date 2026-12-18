import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import { html, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';

export type ThinkPhase = 'waiting' | 'running' | 'done';
export type ThinkStepStatus = 'done' | 'run' | 'fail';

export type ThinkThumbImage = {
  src: string;
  name?: string;
  /**
   * 图片身份：同一张图在跨渲染时保持同一个值，缩略图开合 / 插删的配对靠它。
   * 有 `key` 用它配对；缺省退回「wrap 内 DOM 顺序下标」——不传也不会把相邻图错配，
   * 但中间插删图时新图只能按位置淡入，老图不会跟着原图滑位。
   * 建议用内容指纹（如 sha256）或稳定的资源路径；同一组 `thumbs` 内需唯一。
   */
  key?: string;
};
export type ThinkThumbFailed = {
  status: 'fail';
  /**
   * 失败格身份：同一组 `thumbs` 内需唯一，跨渲染保持同一个值，开合 / 插删按它配对。
   * 缺省为 `fail`；多个失败格并存时建议各自传 key，避免退化成同一配对身份。
   */
  key?: string;
  /** 无障碍文案；缺省沿用内置「图片生成失败」。 */
  name?: string;
};
export type ThinkThumbRunning = { status: 'run'; done?: number; total?: number; label?: string };

/** 步骤内缩略图：图片、失败格、生成中格（生成中带进度）。 */
export type ThinkThumb = ThinkThumbImage | ThinkThumbFailed | ThinkThumbRunning;

export type ThinkStep = {
  status: ThinkStepStatus;
  title: string;
  note?: string;
  thumbs?: ThinkThumb[];
};

const PHASES = new Set<ThinkPhase>(['waiting', 'running', 'done']);

/** 收起时首行露出的格子数量（含行末的生成中格）。 */
const THUMB_HEAD_COUNT = 4;

type ThinkingMotionApi = {
  mount?: unknown;
  thumbsMotionMs?: number;
  thumbsMotionPadMs?: number;
};

/**
 * 新图排队间隔 = 滑位时长 + 清理余量，和 `js/thinking.js` 用同一组数。
 * 没挂 helper、或用户偏好减少动效时没有滑位可保护，不必排队。
 */
function thumbHoldMs(): number {
  if (typeof window === 'undefined') return 0;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
  const api = (window as Window & { MoreAIThinking?: ThinkingMotionApi }).MoreAIThinking;
  if (!api?.mount) return 0;
  return (api.thumbsMotionMs ?? 500) + (api.thumbsMotionPadMs ?? 40);
}

/** 只认格子增删。生成中格的 done / total / 文案不进签名，避免秒表刷新被当成插图。 */
function thumbToken(thumb: ThinkThumb, index: number): string {
  if ('status' in thumb) {
    if (thumb.status === 'fail') return thumb.key ? `f:${thumb.key}` : 'fail';
    return 'run';
  }
  if (thumb.key) return `k:${thumb.key}`;
  return `p:${index}:${thumb.src}`;
}

function thumbSignature(steps: ThinkStep[]): string {
  return steps
    .map((step) => (step.thumbs ?? []).map((thumb, index) => thumbToken(thumb, index)).join(','))
    .filter((part) => part.length > 0)
    .join('|');
}

/** 开合箭头：对齐 Thinking 场景单 chevron（朝右）；`.open` 时 CSS 旋转 90° 朝下。 */
const CHEV = html`<span class="think-chev-box"
  ><svg
    class="think-chev"
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M5.25 3.5 8.75 7 5.25 10.5"
      stroke="currentColor"
      stroke-width="1.17"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg
></span>`;

const STEP_ICO = html`<i class="think-step-ico" aria-hidden="true"
  ><span class="think-step-layer is-run"><mai-icon name="jiazai" size="sm"></mai-icon></span
  ><span class="think-step-layer is-done"><mai-icon name="xiaoyan-xiao" size="sm"></mai-icon></span
  ><span class="think-step-layer is-fail"><mai-icon name="guanbi-xiao" size="sm"></mai-icon></span
></i>`;

const FAIL_ICON = html`<svg
  class="think-fail-ico"
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  aria-hidden="true"
>
  <path
    d="M18.19 12.9765C18.8194 12.97 19.4439 13.0885 20.0273 13.3249C20.6106 13.5613 21.1414 13.911 21.5887 14.3538C22.0361 14.7966 22.3913 15.3237 22.6336 15.9046C22.876 16.4856 23.0008 17.1088 23.0008 17.7382C23.0008 18.3677 22.876 18.9909 22.6336 19.5719C22.3913 20.1528 22.0361 20.6799 21.5887 21.1227C21.1414 21.5655 20.6106 21.9152 20.0273 22.1516C19.4439 22.388 18.8194 22.5064 18.19 22.5C16.9356 22.4871 15.7369 21.9798 14.8543 21.0882C13.9718 20.1966 13.4768 18.9928 13.4768 17.7382C13.4768 16.4837 13.9718 15.2799 14.8543 14.3883C15.7369 13.4967 16.9356 12.9894 18.19 12.9765ZM16.286 2.5C17.2965 2.5 18.2656 2.90141 18.9801 3.61592C19.6946 4.33044 20.096 5.29953 20.096 6.31V12.35C19.4842 12.1336 18.8399 12.0232 18.191 12.0235V6.31C18.191 5.80476 17.9903 5.32022 17.633 4.96296C17.2758 4.6057 16.7912 4.405 16.286 4.405H4.8575C4.35226 4.405 3.86772 4.6057 3.51046 4.96296C3.1532 5.32022 2.9525 5.80476 2.9525 6.31V17.7385C2.9525 18.2437 3.1532 18.7283 3.51046 19.0855C3.86772 19.4428 4.35226 19.6435 4.8575 19.6435H12.8025C13.0512 20.3462 13.4351 20.9933 13.9325 21.5485H4.857C4.35666 21.5485 3.86122 21.45 3.39897 21.2585C2.93672 21.067 2.51671 20.7864 2.16292 20.4326C1.80913 20.0788 1.52849 19.6588 1.33702 19.1965C1.14555 18.7343 1.047 18.2388 1.047 17.7385V6.31C1.047 5.80958 1.14558 5.31406 1.33711 4.85175C1.52864 4.38943 1.80938 3.96937 2.16327 3.61557C2.51717 3.26177 2.9373 2.98114 3.39967 2.78973C3.86203 2.59832 4.35758 2.49987 4.858 2.5H16.286ZM19.975 15.595C19.9279 15.595 19.8813 15.6043 19.8378 15.6223C19.7943 15.6403 19.7548 15.6667 19.7215 15.7L18.191 17.235L16.66 15.7C16.5928 15.6329 16.5016 15.5953 16.4066 15.5954C16.3117 15.5954 16.2206 15.6333 16.1535 15.7005C16.0864 15.7677 16.0488 15.8589 16.0488 15.9539C16.0489 16.0488 16.0868 16.1399 16.154 16.207L17.688 17.738L16.154 19.269C16.1122 19.3106 16.0814 19.3618 16.0642 19.4182C16.047 19.4745 16.044 19.5343 16.0555 19.5921C16.067 19.6499 16.0926 19.704 16.13 19.7495C16.1674 19.795 16.2155 19.8306 16.27 19.853C16.3135 19.871 16.3601 19.8803 16.4072 19.8803C16.4543 19.8803 16.501 19.871 16.5445 19.853C16.5877 19.8348 16.627 19.8083 16.66 19.775L18.191 18.241L19.7215 19.775C19.7716 19.8252 19.8355 19.8595 19.9052 19.8734C19.9748 19.8873 20.0469 19.8802 20.1125 19.853C20.1557 19.8348 20.195 19.8083 20.228 19.775C20.2614 19.7419 20.288 19.7025 20.3061 19.6591C20.3242 19.6156 20.3335 19.5691 20.3335 19.522C20.3335 19.4749 20.3242 19.4284 20.3061 19.3849C20.288 19.3415 20.2614 19.3021 20.228 19.269L18.694 17.738L20.228 16.2065C20.2948 16.1392 20.3323 16.0483 20.3323 15.9535C20.3323 15.8587 20.2948 15.7678 20.228 15.7005C20.1948 15.6672 20.1554 15.6408 20.112 15.6228C20.0685 15.6048 20.022 15.595 19.975 15.595ZM15.658 8.7315C15.8015 8.5815 16.0345 8.5815 16.178 8.7315C16.247 8.8035 16.286 8.9015 16.286 9.003V12.3505C14.067 13.135 12.4765 15.2505 12.4765 17.738H9.139C9.11396 17.738 9.08905 17.7344 9.065 17.7275L5.1335 17.717C5.05874 17.7152 4.98777 17.6838 4.93612 17.6297C4.88448 17.5756 4.85639 17.5033 4.858 17.4285C4.858 17.3525 4.887 17.279 4.938 17.2255L8.737 11.7565C8.8805 11.6065 9.1135 11.6065 9.257 11.7565L11.0095 13.5875L15.658 8.7315ZM6.2855 6.31C6.66443 6.31 7.02783 6.46053 7.29578 6.72847C7.56372 6.99641 7.71425 7.35982 7.71425 7.73875C7.71425 8.11768 7.56372 8.48109 7.29578 8.74903C7.02783 9.01697 6.66443 9.1675 6.2855 9.1675C5.90664 9.1675 5.54329 9.017 5.2754 8.7491C5.0075 8.48121 4.857 8.11786 4.857 7.739C4.857 7.36014 5.0075 6.99679 5.2754 6.7289C5.54329 6.461 5.90664 6.31 6.2855 6.31Z"
    fill="currentColor"
  />
</svg>`;

function failThumb(label: string, key?: string) {
  return html`<span class="think-thumb is-failed" role="img" aria-label=${label} data-thumb-key=${key ?? 'fail'}
    >${FAIL_ICON}</span
  >`;
}

const THUMBS_TOGGLE_ICON = html`<span class="think-thumbs-toggle-ico" aria-hidden="true"
  ><svg class="is-collapse" width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path
      d="M5.685 7.1125C5.78092 7.03453 5.90232 6.99485 6.02578 7.00113C6.14923 7.00741 6.26598 7.0592 6.3535 7.1465L8.8535 9.6465C8.94458 9.7408 8.99498 9.8671 8.99384 9.9982C8.9927 10.1293 8.94011 10.2547 8.84741 10.3474C8.75471 10.4401 8.6293 10.4927 8.4982 10.4938C8.3671 10.495 8.2408 10.4446 8.1465 10.3535L6 8.207L3.8535 10.3535C3.7592 10.4446 3.6329 10.495 3.5018 10.4938C3.3707 10.4927 3.24529 10.4401 3.15259 10.3474C3.05989 10.2547 3.0073 10.1293 3.00616 9.9982C3.00502 9.8671 3.05542 9.7408 3.1465 9.6465L5.6465 7.1465L5.6845 7.1125H5.685ZM8.1465 1.6465C8.19262 1.59874 8.2478 1.56065 8.3088 1.53445C8.3698 1.50824 8.43541 1.49445 8.5018 1.49387C8.56819 1.4933 8.63403 1.50595 8.69548 1.53109C8.75692 1.55623 8.81275 1.59336 8.8597 1.6403C8.90664 1.68725 8.94377 1.74307 8.96891 1.80452C8.99405 1.86597 9.0067 1.93181 9.00613 1.9982C9.00555 2.06459 8.99175 2.1302 8.96555 2.1912C8.93935 2.2522 8.90125 2.30738 8.8535 2.3535L6.3535 4.8535C6.25974 4.94724 6.13258 4.99989 6 4.99989C5.86742 4.99989 5.74026 4.94724 5.6465 4.8535L3.1465 2.3535C3.09874 2.30738 3.06065 2.2522 3.03445 2.1912C3.00824 2.1302 2.99445 2.06459 2.99387 1.9982C2.9933 1.93181 3.00595 1.86597 3.03109 1.80452C3.05623 1.74307 3.09336 1.68725 3.1403 1.6403C3.18725 1.59336 3.24307 1.55623 3.30452 1.53109C3.36597 1.50595 3.43181 1.49387 3.4982 1.49387C3.56459 1.49445 3.6302 1.50824 3.6912 1.53445C3.7522 1.56065 3.80738 1.59874 3.8535 1.6465L6 3.793L8.1465 1.6465Z"
      fill="currentColor"
    />
  </svg>
  <svg class="is-expand" width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path
      d="M8.1465 7.1465C8.19262 7.09874 8.2478 7.06065 8.3088 7.03445C8.3698 7.00824 8.43541 6.99445 8.5018 6.99387C8.56819 6.9933 8.63403 7.00595 8.69548 7.03109C8.75692 7.05623 8.81275 7.09336 8.8597 7.1403C8.90664 7.18725 8.94377 7.24307 8.96891 7.30452C8.99405 7.36597 9.0067 7.43181 9.00613 7.4982C9.00555 7.56459 8.99176 7.6302 8.96555 7.6912C8.93935 7.7522 8.90125 7.80738 8.8535 7.8535L6.3535 10.3535C6.25974 10.4472 6.13258 10.4999 6 10.4999C5.86742 10.4999 5.74026 10.4472 5.6465 10.3535L3.1465 7.8535C3.05542 7.7592 3.00502 7.6329 3.00616 7.5018C3.0073 7.3707 3.05989 7.2453 3.15259 7.15259C3.24529 7.05989 3.3707 7.0073 3.5018 7.00616C3.6329 7.00502 3.7592 7.05542 3.8535 7.1465L6 9.293L8.1465 7.1465ZM5.6845 1.6125C5.78046 1.53439 5.90197 1.49463 6.02554 1.50091C6.14911 1.50719 6.26596 1.55906 6.3535 1.6465L8.8535 4.1465C8.94458 4.2408 8.99498 4.3671 8.99384 4.4982C8.9927 4.6293 8.94011 4.7547 8.84741 4.84741C8.7547 4.94011 8.6293 4.9927 8.4982 4.99384C8.3671 4.99498 8.2408 4.94458 8.1465 4.8535L6 2.707L3.8535 4.8535C3.7592 4.94458 3.6329 4.99498 3.5018 4.99384C3.3707 4.9927 3.24529 4.94011 3.15259 4.84741C3.05989 4.7547 3.0073 4.6293 3.00616 4.4982C3.00502 4.3671 3.05542 4.2408 3.1465 4.1465L5.6465 1.6465L5.6845 1.6125Z"
      fill="currentColor"
    />
  </svg>
</span>`;

function isRunThumb(thumb: ThinkThumb): thumb is ThinkThumbRunning {
  return 'status' in thumb && thumb.status === 'run';
}

function parseThumbs(value: unknown): ThinkThumb[] {
  if (!Array.isArray(value)) return [];
  const thumbs: ThinkThumb[] = [];
  for (const item of value) {
    if (typeof item === 'string' && item) {
      thumbs.push({ src: item });
      continue;
    }
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    if (row.status === 'fail') {
      const thumb: ThinkThumbFailed = { status: 'fail' };
      if (typeof row.name === 'string' && row.name) thumb.name = row.name;
      if (typeof row.key === 'string' && row.key) thumb.key = row.key;
      thumbs.push(thumb);
      continue;
    }
    if (row.status === 'run') {
      const thumb: ThinkThumbRunning = { status: 'run' };
      if (typeof row.done === 'number' && Number.isFinite(row.done)) thumb.done = Math.max(0, Math.floor(row.done));
      if (typeof row.total === 'number' && Number.isFinite(row.total)) {
        thumb.total = Math.max(0, Math.floor(row.total));
      }
      if (typeof row.label === 'string' && row.label) thumb.label = row.label;
      thumbs.push(thumb);
      continue;
    }
    if (typeof row.src === 'string' && row.src) {
      const thumb: ThinkThumbImage = { src: row.src };
      if (typeof row.name === 'string' && row.name) thumb.name = row.name;
      if (typeof row.key === 'string' && row.key) thumb.key = row.key;
      thumbs.push(thumb);
    }
  }
  return thumbs;
}

function stepsFromList(data: unknown): ThinkStep[] {
  if (!Array.isArray(data)) return [];
  const steps: ThinkStep[] = [];
  for (const item of data) {
    if (!item || typeof item !== 'object') continue;
    const row = item as Record<string, unknown>;
    const status = row.status;
    const title = row.title;
    if (status !== 'done' && status !== 'run' && status !== 'fail') continue;
    if (typeof title !== 'string' || !title) continue;
    const step: ThinkStep = { status, title };
    if (typeof row.note === 'string') step.note = row.note;
    const thumbs = parseThumbs(row.thumbs);
    if (thumbs.length) step.thumbs = thumbs;
    steps.push(step);
  }
  return steps;
}

function parseSteps(value: string | null): ThinkStep[] {
  if (!value) return [];
  try {
    return stepsFromList(JSON.parse(value) as unknown);
  } catch {
    return [];
  }
}

function renderThumb(thumb: ThinkThumb, failLabel: string, thumbLabel: string): TemplateResult | typeof nothing {
  if ('status' in thumb) {
    return thumb.status === 'fail' ? failThumb(thumb.name || failLabel, thumb.key) : nothing;
  }
  return html`<span
    class="think-thumb"
    role="img"
    aria-label=${thumb.name || thumbLabel}
    data-thumb-key=${thumb.key ?? nothing}
    ><img src=${thumb.src} alt=""
  /></span>`;
}

function renderProgressThumb(
  thumb: ThinkThumb,
  slot: 'collapsed' | 'expanded',
  generating: string,
): TemplateResult | typeof nothing {
  if (!isRunThumb(thumb)) return nothing;
  const total = thumb.total ?? 0;
  const count = total ? `${Math.min(thumb.done ?? 0, total)}/${total}` : '';
  const slotClass = slot === 'collapsed' ? 'think-progress-only-collapsed' : 'think-progress-only-expanded';
  return html`<span
    class="think-thumb is-progress ${slotClass}"
    data-aurora
    data-thumb-key=${`progress-${slot}`}
    aria-hidden="true"
    ><canvas width="72" height="72"></canvas><i class="think-aurora-gr"></i
    ><span class="think-aurora-copy"
      >${count ? html`<b>${count}</b>` : nothing}<span class="think-progress-label"
        >${thumb.label || generating}<span class="think-dots"><i>.</i><i>.</i><i>.</i></span></span
      ></span
    ></span
  >`;
}

/**
 * MOREAI 思考过程。视觉与交互对齐 `.think.paper-think` / Thinking 场景切片。
 * 不含头像 / 「MoreAI」标题——身份行挂 [`library/avatar.html`](../../../library/avatar.html) 的 `.ai-face`。
 *
 * <mai-thinking phase="waiting" clock="思考中 2秒"></mai-thinking>
 * <mai-thinking phase="running" open clock="思考中 12秒" stage="生成大纲" steps='[...]'></mai-thinking>
 * <mai-thinking phase="done" open clock="已完成 用时1分34秒" steps='[...]'></mai-thinking>
 *
 * 步骤的 `thumbs` 由组件渲染：图片 `{src,name?,key?}`、失败格 `{status:'fail',key?,name?}`、
 * 生成中格 `{status:'run',done,total}`（也接受图片字符串简写）。
 * 图片与失败格的 `key` 是跨渲染身份（图片缺省退回 DOM 顺序下标，失败格缺省 `fail`），
 * 开合与插删靠它配对；失败格的 `name` 写入 aria-label，缺省沿用内置「图片生成失败」。
 * 收起时首行合计 4 格（含生成中格），其余进展开区；行数 ≥ 2 才出现展开/收起。
 * 新缩略图按滑位时长排队：上一轮滑位或开合还没结束时不插入，等它自然播完再渲染下一批，
 * 不中途掐断动画。排队期间步骤文案停在已显示的那一批（进度数字和缩略图一致），
 * `clock` / `stage` 仍实时更新。只有缩略图增删或展开/收起才播放滑位。
 * 步骤态用 `mai-icon`：`jiazai` / `xiaoyan-xiao` / `guanbi-xiao`。头部开合箭头对齐 Thinking 场景单 chevron（朝右，展开时旋转 90°），不用 `zhankai1`/`shouqi1`。
 * 点头部派发可取消的 `OpenChange`（`detail.open` 为下一态）。未取消时自己翻转 `open`；
 * `preventDefault()` 后不改 `open`，由外部写回。
 * 缩略图展开 / aurora 需页面另挂 `js/thinking.js`。
 */
@customElement('mai-thinking')
export class MaiThinking extends MaiElement {
  @property({ reflect: true })
  phase: ThinkPhase = 'waiting';

  @property({ type: Boolean, reflect: true })
  open = false;

  @property()
  clock = '';

  /** 进行中阶段标题（扫光） */
  @property()
  stage = '';

  @property({ attribute: 'wait-message' })
  waitMessage = '等待大模型响应...';

  /** 调用方最近一次写入。getter 立刻反映它；画面可能仍停在上一批。 */
  #assignedSteps: ThinkStep[] = [];

  /** 已经画出来的步骤。排队期间进度文案和缩略图都用这份，避免数字跑在图前面。 */
  #shownSteps: ThinkStep[] = [];

  #queuedSteps: ThinkStep[] | null = null;

  #paintedThumbSig = '';

  #thumbHoldTimer = 0;

  #animWatch: MutationObserver | null = null;

  /** 属性赋值只接受步骤数组。HTML attribute 仍是 JSON，由 converter 解析后再写入。 */
  @property({
    attribute: 'steps',
    converter: {
      fromAttribute: parseSteps,
    },
  })
  get steps(): ThinkStep[] {
    return this.#assignedSteps;
  }

  set steps(value: ThinkStep[] | null | undefined) {
    const old = this.#assignedSteps;
    this.#assignedSteps = stepsFromList(value);
    this.#ingestSteps(this.#assignedSteps);
    this.requestUpdate('steps', old);
  }

  #ingestSteps(next: ThinkStep[]) {
    if (thumbSignature(next) === thumbSignature(this.#shownSteps)) {
      this.#queuedSteps = null;
      this.#shownSteps = next;
      return;
    }
    if (this.#thumbsBusy()) {
      this.#queuedSteps = next;
      this.#ensureAnimWatch();
      return;
    }
    this.#queuedSteps = null;
    this.#shownSteps = next;
  }

  #thumbsBusy(): boolean {
    return this.#thumbHoldTimer !== 0 || !!this.querySelector('[data-thumbs-wrap].is-animating');
  }

  #startThumbHold() {
    const ms = thumbHoldMs();
    if (ms <= 0) return;
    this.#clearThumbHold();
    this.#thumbHoldTimer = window.setTimeout(() => {
      this.#thumbHoldTimer = 0;
      this.#flushQueuedSteps();
    }, ms);
  }

  #clearThumbHold() {
    if (!this.#thumbHoldTimer) return;
    window.clearTimeout(this.#thumbHoldTimer);
    this.#thumbHoldTimer = 0;
  }

  /** 只在滑位和开合都结束后放入下一批，不掐断正在跑的动画。 */
  #flushQueuedSteps() {
    if (!this.isConnected || !this.#queuedSteps || this.#thumbsBusy()) return;
    const next = this.#queuedSteps;
    this.#queuedSteps = null;
    this.#shownSteps = next;
    this.requestUpdate();
  }

  #onAnimSignal = () => {
    this.#flushQueuedSteps();
  };

  #ensureAnimWatch() {
    if (this.#animWatch || typeof MutationObserver === 'undefined') return;
    this.#animWatch = new MutationObserver(() => this.#flushQueuedSteps());
    this.#animWatch.observe(this, { subtree: true, attributes: true, attributeFilter: ['class'] });
    this.addEventListener('transitionend', this.#onAnimSignal);
  }

  #toggle = (event: Event) => {
    event.stopPropagation();
    const next = !this.open;
    const change = new CustomEvent<MaiThinkingOpenChangeDetail>('OpenChange', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail: { open: next },
    });
    this.dispatchEvent(change);
    if (!change.defaultPrevented) this.open = next;
  };

  #rootClasses(): string {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    const classes = ['think', 'paper-think'];
    if (this.open) classes.push('open');
    if (phase === 'waiting') classes.push('is-waiting');
    if (phase === 'done') classes.push('done');
    return classes.join(' ');
  }

  #renderThumbs(step: ThinkStep): TemplateResult | typeof nothing {
    const thumbs = step.thumbs ?? [];
    if (!thumbs.length) return nothing;

    const stills: ThinkThumb[] = [];
    const runs: ThinkThumb[] = [];
    for (const thumb of thumbs) (isRunThumb(thumb) ? runs : stills).push(thumb);
    const headStills = Math.max(0, THUMB_HEAD_COUNT - runs.length);
    const head = stills.slice(0, headStills);
    const extra = stills.slice(headStills);
    /* 有没有第二行决定「展开 / 收起」按钮；生成中格即使没有多余图片也要放进展开区，
       否则展开态会少掉那一格（3 图 + 生成中格时正好是这种情况）。 */
    const hasMore = extra.length > 0;
    const hasMoreArea = hasMore || runs.length > 0;

    return html`
      <div class="think-thumbs-wrap" data-thumbs-wrap>
        <div class="think-thumbs-viewport">
          <div class="think-thumbs-shell">
            <div class="think-thumbs-head">
              ${head.map((thumb) => renderThumb(thumb, this.maiText('thinking.fail'), this.maiText('thinking.thumb')))}
              ${runs.map((thumb) => renderProgressThumb(thumb, 'collapsed', this.maiText('thinking.generating')))}
            </div>
            ${hasMoreArea
              ? html`<div class="think-thumbs-more" aria-hidden="false">
                  <div class="think-thumbs-clip">
                    <div class="think-thumbs-extra">
                      ${extra.map((thumb) => renderThumb(thumb, this.maiText('thinking.fail'), this.maiText('thinking.thumb')))}
                      ${runs.map((thumb) => renderProgressThumb(thumb, 'expanded', this.maiText('thinking.generating')))}
                    </div>
                    <i class="think-thumbs-fade" aria-hidden="true"></i>
                  </div>
                </div>`
              : nothing}
          </div>
        </div>
        ${hasMore
          ? html`<button
              type="button"
              class="think-thumbs-toggle"
              data-thumbs-toggle
              aria-expanded="true"
            >
              <span class="think-thumbs-toggle-label"></span>${THUMBS_TOGGLE_ICON}
            </button>`
          : nothing}
      </div>
    `;
  }

  #renderStep(step: ThinkStep): TemplateResult {
    const shine = step.status === 'run' ? ' think-shine-ink' : '';
    return html`
      <li class="think-step" data-s=${step.status}>
        ${STEP_ICO}
        <div class="think-step-copy">
          <span class="think-step-t${shine}">${step.title}</span>
          ${step.note ? html`<p class="think-step-n">${step.note}</p>` : nothing}
          ${this.#renderThumbs(step)}
        </div>
      </li>
    `;
  }

  #renderBody(): TemplateResult | typeof nothing {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    if (phase === 'waiting') return nothing;

    return html`
      <div class="think-body">
        <ul class="think-steps mai-thinking__steps">
          ${this.#shownSteps.map((step) => this.#renderStep(step))}
        </ul>
      </div>
    `;
  }

  #renderHead(): TemplateResult | typeof nothing {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    if (phase === 'waiting') {
      return html`<p class="think-stage-msg think-shine">${this.maiCopy('thinking.wait', this.waitMessage, '等待大模型响应...', 'wait-message')}</p>`;
    }
    if (phase === 'running') {
      return html`
        <div class="think-clock-row"><span class="think-clock">${this.clock || this.maiText('thinking.clock.running')}</span></div>
        <button
          type="button"
          class="think-stage-head"
          aria-expanded=${this.open ? 'true' : 'false'}
          @click=${this.#toggle}
        >
          <span class="think-stage-title think-shine-ink">${this.stage || this.maiText('thinking.clock.running')}</span>${CHEV}
        </button>
      `;
    }
    return html`
      <button
        type="button"
        class="think-done-head"
        aria-expanded=${this.open ? 'true' : 'false'}
        @click=${this.#toggle}
      >
        <span class="think-clock">${this.clock || this.maiText('thinking.clock.done')}</span>${CHEV}
      </button>
    `;
  }

  /** 文案由脚本按收起态改写。模板里不放绑定，避免 textContent 拆掉 Lit 标记。 */
  #paintThumbToggle(): void {
    const label = this.querySelector('.think-thumbs-toggle-label');
    if (!label) return;
    const collapsed = Boolean(this.querySelector('[data-thumbs-wrap]')?.classList.contains('is-collapsed'));
    const text = this.maiText(collapsed ? 'thinking.expand' : 'thinking.collapse');
    if (label.textContent !== text) label.textContent = text;
  }

  #mountHelpers() {
    const root = this.querySelector<HTMLElement>('[data-think]');
    const thinkApi = (
      window as Window & { MoreAIThinking?: { mount?: (n: HTMLElement | null) => void } }
    ).MoreAIThinking;
    thinkApi?.mount?.(root);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#ensureAnimWatch();
  }

  override disconnectedCallback(): void {
    this.#clearThumbHold();
    this.#animWatch?.disconnect();
    this.#animWatch = null;
    this.removeEventListener('transitionend', this.#onAnimSignal);
    super.disconnectedCallback();
  }

  protected override updated(): void {
    super.updated();
    const sig = thumbSignature(this.#shownSteps);
    const painted = this.#paintedThumbSig;
    this.#paintedThumbSig = sig;
    this.#mountHelpers();
    this.#paintThumbToggle();
    /* 上一批已经画过、这一批集合变了，滑位才会开始。从这一刻起排队，不打断它。 */
    if (painted !== '' && sig !== painted) this.#startThumbHold();
    this.#ensureAnimWatch();
  }

  protected override render() {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    return html`
      <div class=${this.#rootClasses()} data-think>
        ${phase === 'waiting'
          ? html`<div class="think-clock-row"><span class="think-clock">${this.clock || this.maiText('thinking.clock.running')}</span></div>`
          : nothing}
        ${this.#renderHead()} ${this.#renderBody()}
      </div>
    `;
  }
}

export type MaiThinkingOpenChangeDetail = { open: boolean };

declare global {
  interface HTMLElementTagNameMap {
    'mai-thinking': MaiThinking;
  }

  interface HTMLElementEventMap {
    OpenChange: CustomEvent<MaiThinkingOpenChangeDetail>;
  }
}

/**
 * `mai-thinking` 在 React / JSX 里的属性类型。包的 d.ts 已自带 `declare module 'react'`，
 * 平铺 node_modules 的消费方不用再声明；pnpm 这类每个包带独立 React 类型的环境，
 * 页面侧用这一个导出补一次 `IntrinsicElements` 即可，公用的只有这份类型。
 */
export type MaiThinkingAttributes = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
  phase?: ThinkPhase;
  open?: boolean;
  clock?: string;
  stage?: string;
  steps?: ThinkStep[];
  'wait-message'?: string;
  onOpenChange?: (event: CustomEvent<MaiThinkingOpenChangeDetail>) => void;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'mai-thinking': MaiThinkingAttributes;
    }
  }
}
