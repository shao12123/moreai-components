import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { MaiElement } from '../mai-element';
import './mai-icon';

export type ThinkPhase = 'waiting' | 'running' | 'done';
export type ThinkStepStatus = 'done' | 'run' | 'fail';

export type ThinkStep = {
  status: ThinkStepStatus;
  title: string;
  note?: string;
};

const PHASES = new Set<ThinkPhase>(['waiting', 'running', 'done']);

/** 展开箭头 / 步骤态：统一走 mai-icon（iconfont） */
const CHEV = html`<span class="think-chev-box"
  ><mai-icon class="think-chev" name="you" size="sm"></mai-icon
></span>`;

const STEP_ICO = html`<i class="think-step-ico" aria-hidden="true"
  ><span class="think-step-layer is-run"><mai-icon name="jiazai" size="sm"></mai-icon></span
  ><span class="think-step-layer is-done"><mai-icon name="xiaoyan-xiao" size="sm"></mai-icon></span
  ><span class="think-step-layer is-fail"><mai-icon name="guanbi-xiao" size="sm"></mai-icon></span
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
 * 不含头像 / 「MoreAI」标题——身份行挂 [`library/avatar.html`](../../../library/avatar.html) 的 `.ai-face`。
 *
 * <mai-thinking phase="waiting" clock="思考中 2秒"></mai-thinking>
 * <mai-thinking phase="running" open clock="思考中 12秒" stage="生成大纲" steps='[...]'></mai-thinking>
 * <mai-thinking phase="done" open clock="已完成 用时1分34秒" steps='[...]'></mai-thinking>
 *
 * 也可直接塞入整条 `<li class="think-step">…</li>` 子节点（普通步骤 + 含生图缩略图的步骤一起写）；
 * 有作者子节点时改用子节点列表，忽略属性 `steps`（二选一，不是只剩生图）。
 * 步骤态 / 展开箭头用 `mai-icon`：`jiazai` / `xiaoyan-xiao` / `guanbi-xiao` / `you`。
 * 生图展开 / aurora 需页面另挂 `js/thinking.js`。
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
    const thinkApi = (
      window as Window & { MoreAIThinking?: { mount?: (n: HTMLElement | null) => void } }
    ).MoreAIThinking;
    thinkApi?.mount?.(root);
  }

  protected override updated(): void {
    super.updated();
    this.#mountHelpers();
  }

  protected override render() {
    const phase = PHASES.has(this.phase) ? this.phase : 'waiting';
    return html`
      <div class=${this.#rootClasses()} data-think>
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
