/**
 * @moreai/ui 入口。当前只注册按钮，其余组件后续再加。
 *
 *   import '@moreai/tokens/tokens.css'; // 或页面已有的 tokens/tokens.css
 *   import '@moreai/ui/ui.css';
 *   import '@moreai/ui/register';
 */
import './styles/ui.css';
import './components/mai-button';

export { MaiButton, type ButtonSize, type ButtonType, type ButtonVariant } from './components/mai-button';
