import { customElement } from 'lit/decorators.js';
import './mai-chip';

/**
 * Chip 横滑行宿主。子节点由页面或脚本写入（常见 `mai-chip`）。
 * 不用 Lit 投影，避免 `innerHTML` 灌入被重渲染清掉。
 *
 * <mai-chips>
 *   <mai-chip selected>全部</mai-chip>
 * </mai-chips>
 */
@customElement('mai-chips')
export class MaiChips extends HTMLElement {}

declare global {
  interface HTMLElementTagNameMap {
    'mai-chips': MaiChips;
  }
}
