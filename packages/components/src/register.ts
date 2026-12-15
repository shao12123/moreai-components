/**
 * @moreai/ui 入口。注册清单里已有的组件。
 *
 *   import '@moreai-carry/tokens/tokens.css'; // 或页面已有的 tokens/tokens.css
 *   import '@moreai/ui/ui.css';
 *   import '@moreai/ui/register';
 */
import './styles/ui.css';
import '../../../css/ai-face.css';
import '../../../css/thinking.css';
import '../../../css/file-card.css';
import '../../../css/error-card.css';
import '../../../css/conversation.css';
import '../../../css/composer.css';
import './components/mai-button';
import './components/mai-tag';
import './components/mai-icon';
import './components/mai-input';
import './components/mai-textarea';
import './components/mai-thinking';
import './components/mai-dialog';
import './components/mai-avatar';
import './components/mai-card';
import './components/mai-file-card';
import './components/mai-error-card';
import './components/mai-composer';

export { MaiButton, type ButtonSize, type ButtonType, type ButtonVariant } from './components/mai-button';
export { MaiTag, type TagVariant } from './components/mai-tag';
export { MaiIcon, iconName, type IconSize } from './components/mai-icon';
export { MaiInput, type InputStatus } from './components/mai-input';
export { MaiTextarea } from './components/mai-textarea';
export {
  MaiThinking,
  type ThinkPhase,
  type ThinkStep,
  type ThinkStepStatus,
} from './components/mai-thinking';
export { MaiDialog, type DialogSize } from './components/mai-dialog';
export {
  MaiAvatar,
  type AvatarFaceState,
  type AvatarKind,
  type AvatarSize,
} from './components/mai-avatar';
export { MaiCard } from './components/mai-card';
export {
  MaiFileCard,
  type FileCardType,
  type FileCardVariant,
} from './components/mai-file-card';
export { MaiErrorCard, type ErrorCardState } from './components/mai-error-card';
export { MaiComposer, type ComposerVariant } from './components/mai-composer';
export { ICON_CATALOG, type IconCatalogItem } from './icons/catalog';
export { ICON_COUNT, ICON_GLYPHS, ICON_PROJECT_ID } from './icons/glyphs';
