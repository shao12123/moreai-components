/**
 * @moreai/ui 入口。注册清单里已有的组件。
 *
 *   import '@moreai/tokens/tokens.css'; // 或页面已有的 tokens/tokens.css
 *   import '@moreai/ui/ui.css';
 *   import '@moreai/ui/register';
 */
import './styles/ui.css';
import '../../../css/ai-face.css';
import '../../../css/thinking.css';
import './components/mai-button';
import './components/mai-tag';
import './components/mai-icon';
import './components/mai-input';
import './components/mai-textarea';
import './components/mai-thinking';

export { MaiButton, type ButtonSize, type ButtonType, type ButtonVariant } from './components/mai-button';
export { MaiTag, type TagVariant } from './components/mai-tag';
export { MaiIcon, iconName, type IconSize } from './components/mai-icon';
export { MaiInput, type InputStatus } from './components/mai-input';
export { MaiTextarea } from './components/mai-textarea';
export {
  MaiThinking,
  type ThinkFace,
  type ThinkPhase,
  type ThinkStep,
  type ThinkStepStatus,
} from './components/mai-thinking';
export { ICON_CATALOG, type IconCatalogItem } from './icons/catalog';
export { ICON_COUNT, ICON_GLYPHS, ICON_PROJECT_ID } from './icons/glyphs';
