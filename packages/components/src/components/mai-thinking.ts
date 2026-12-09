import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';

export type ThinkPhase = 'waiting' | 'running' | 'done';
export type ThinkStepStatus = 'done' | 'run' | 'fail';
export type ThinkFace = 'idle' | 'thinking' | 'streaming' | 'done' | 'error';

export type ThinkStep = {
  status: ThinkStepStatus;
  title: string;
  note?: string;
};

const PHASES = new Set<ThinkPhase>(['waiting', 'running', 'done']);

const CHEV = html`<span class="think-chev-box"
  ><svg class="think-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M5.25 3.5 8.75 7 5.25 10.5"
      stroke="currentColor"
      stroke-width="1.17"
      stroke-linecap="round"
      stroke-linejoin="round"
    ></path></svg
></span>`;

const STEP_ICO = html`<i class="think-step-ico" aria-hidden="true"
  ><span class="think-step-layer is-run"
    ><svg class="think-step-spin" width="14" height="14" viewBox="0 192 14 14" fill="none" aria-hidden="true">
      <path
        d="M12.8335 199.001C12.8335 197.547 12.2907 196.146 11.3115 195.071C10.3323 193.997 8.98724 193.327 7.5398 193.192C6.09236 193.058 4.64686 193.469 3.48649 194.344C2.32611 195.22 1.53447 196.497 1.26666 197.926C0.998847 199.355 1.27416 200.832 2.03866 202.068C2.80316 203.305 4.00176 204.211 5.39965 204.61C6.79753 205.009 8.29397 204.871 9.5958 204.225C10.8976 203.578 11.911 202.468 12.4375 201.113"
        stroke="#999"
        stroke-width="1.17"
        stroke-linecap="round"
      ></path></svg></span
  ><span class="think-step-layer is-done"
    ><svg width="12" height="12" viewBox="1 5 12 12" fill="none" aria-hidden="true">
      <path
        d="M11.3976 7.39551C11.5933 7.20085 11.9098 7.20178 12.1046 7.39746C12.2992 7.5932 12.2983 7.90974 12.1026 8.10449L5.57138 14.6045C5.37635 14.7985 5.06134 14.7985 4.8663 14.6045L1.89755 11.6499C1.70186 11.4551 1.70092 11.1386 1.8956 10.9429C2.09034 10.7472 2.40689 10.7463 2.60263 10.9409L5.21884 13.5444L11.3976 7.39551Z"
        fill="#64BB5C"
      ></path></svg></span
  ><span class="think-step-layer is-fail"
    ><svg width="12" height="12" viewBox="1 112 12 12" fill="none" aria-hidden="true">
      <path
        d="M10.6465 113.647C10.8417 113.451 11.1583 113.451 11.3535 113.647C11.5487 113.842 11.5488 114.158 11.3535 114.354L7.70703 118L11.3535 121.647C11.5487 121.842 11.5488 122.158 11.3535 122.354C11.1583 122.549 10.8417 122.549 10.6465 122.354L7 118.707L3.35352 122.354C3.15826 122.549 2.84174 122.549 2.64648 122.354C2.45123 122.158 2.45125 121.842 2.64648 121.647L6.29297 118L2.64648 114.354C2.45123 114.158 2.45125 113.842 2.64648 113.647C2.84175 113.451 3.15825 113.451 3.35352 113.647L7 117.293L10.6465 113.647Z"
        fill="#FE3E48"
      ></path></svg></span
  ></i>`;

function parseSteps(value: string | null): ThinkStep[] {
  if (!value) return [];
  try {
    const data = JSON.parse(value) as unknown;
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
      steps.push(step);
    }
    return steps;
  } catch {
    return [];
  }
}

/**
 * MOREAI 思考过程。视觉与交互对齐 `.think.paper-think` / Thinking 场景切片。
 *
 * <mai-thinking phase="waiting" clock="思考中 2秒"></mai-thinking>
 * <mai-thinking phase="running" open clock="思考中 12秒" stage="生成大纲" steps='[...]'></mai-thinking>
 * <mai-thinking phase="done" open clock="已完成 用时1分34秒" steps='[...]'></mai-thinking>
 *
 * 也可直接塞入 `<li class="think-step">…</li>` 子节点（如生图缩略图复杂 DOM）；有子节点时忽略 steps。
 * 生图展开 / aurora 需页面另挂 `js/thinking.js`；动态头像需 `js/ai-face.js`。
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

  @property()
  name = 'MoreAI';

  /** 覆盖自动推导的头像态 */
  @property({ reflect: true })
  face: ThinkFace | '' = '';

  @property({
    attribute: 'steps',
    converter: {
      fromAttribute: parseSteps,
    },
  })
  steps: ThinkStep[] = [];

  #hasAuthoredSteps = false;

  protected override contentSelector(): string | null {
    return this.#hasAuthoredSteps ? '.mai-thinking__steps' : null;
  }

  protected override update(changed: PropertyValues<this>): void {
    if (!this.hasUpdated) {
      this.#hasAuthoredSteps = Array.from(this.childNodes).some((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return Boolean(node.textContent?.trim());
        const el = node as HTMLElement;
        return el.tagName !== 'SCRIPT';
      });
    }
    super.update(changed);
  }

  #faceState(): ThinkFace {
    if (this.face) return this.face;
    if (this.phase === 'waiting' || this.phase === 'running') return 'thinking';
    if (this.steps.some((step) => step.status === 'fail')) return 'error';
    return 'idle';
  }

  #toggle = (event: Event) => {
    event.stopPropagation();
    this.open = !this.open;
  };

  #rootClasses(): string {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    const classes = ['think', 'paper-think'];
    if (this.open) classes.push('open');
    if (phase === 'waiting') classes.push('is-waiting');
    if (phase === 'done') classes.push('done');
    return classes.join(' ');
  }

  #renderStep(step: ThinkStep): TemplateResult {
    const shine = step.status === 'run' ? ' think-shine-ink' : '';
    return html`
      <li class="think-step" data-s=${step.status}>
        ${STEP_ICO}
        <div class="think-step-copy">
          <span class="think-step-t${shine}">${step.title}</span>
          ${step.note ? html`<p class="think-step-n">${step.note}</p>` : nothing}
        </div>
      </li>
    `;
  }

  #renderBody(): TemplateResult | typeof nothing {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    if (phase === 'waiting') return nothing;

    const stepsContent = this.#hasAuthoredSteps
      ? nothing
      : this.steps.map((step) => this.#renderStep(step));

    return html`
      <div class="think-body">
        <ul class="think-steps mai-thinking__steps">${stepsContent}</ul>
      </div>
    `;
  }

  #renderHead(): TemplateResult | typeof nothing {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    if (phase === 'waiting') {
      return html`<p class="think-stage-msg think-shine">${this.waitMessage}</p>`;
    }
    if (phase === 'running') {
      return html`
        <div class="think-clock-row"><span class="think-clock">${this.clock || '思考中'}</span></div>
        <button
          type="button"
          class="think-stage-head"
          aria-expanded=${this.open ? 'true' : 'false'}
          @click=${this.#toggle}
        >
          <span class="think-stage-title think-shine-ink">${this.stage || '思考中'}</span>${CHEV}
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
        <span class="think-clock">${this.clock || '已完成'}</span>${CHEV}
      </button>
    `;
  }

  #mountHelpers() {
    const root = this.querySelector<HTMLElement>('[data-think]');
    const faceApi = (
      window as Window & {
        MoreAIFace?: {
          renderInto?: (host: Element, state: string) => void;
          setState?: (face: Element, state: string) => void;
          orbSrc?: string | null;
        };
      }
    ).MoreAIFace;
    const thinkApi = (
      window as Window & { MoreAIThinking?: { mount?: (n: HTMLElement | null) => void } }
    ).MoreAIThinking;
    if (faceApi?.renderInto) {
      if (!faceApi.orbSrc) {
        faceApi.orbSrc = new URL('../assets/moreai-orb.png', window.location.href).href;
      }
      this.querySelectorAll('[data-ai-face-host]').forEach((host) => {
        const state = host.getAttribute('data-state') || 'idle';
        const face = host.querySelector('.ai-face');
        if (face && faceApi.setState) {
          faceApi.setState(face, state);
          return;
        }
        faceApi.renderInto?.(host, state);
      });
    }
    thinkApi?.mount?.(root);
  }

  protected override updated(): void {
    super.updated();
    this.#mountHelpers();
  }

  protected override render() {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    const face = this.#faceState();
    return html`
      <div class=${this.#rootClasses()} data-think>
        <div class="think-row">
          <span data-ai-face-host data-state=${face}></span>
          <span class="think-name">${this.name}</span>
        </div>
        ${phase === 'waiting'
          ? html`<div class="think-clock-row"><span class="think-clock">${this.clock || '思考中'}</span></div>`
          : nothing}
        ${this.#renderHead()} ${this.#renderBody()}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'mai-thinking': MaiThinking;
  }
}
