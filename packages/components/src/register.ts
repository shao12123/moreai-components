/**
 * @moreai/ui 入口。注册清单里已有的组件。
 *
 *   import '@moreai-carry/tokens/tokens.css'; // 或页面已有的 tokens/tokens.css
 *   import '@moreai/ui/ui.css';
 *   import '@moreai/ui/register';
 */
import './styles/ui.css';
import '../../../css/shell.css';
import 'prosemirror-view/style/prosemirror.css';
import '../../../css/ai-face.css';
import '../../../css/thinking.css';
import '../../../css/file-card.css';
import '../../../css/error-card.css';
import '../../../css/conversation.css';
import '../../../css/composer.css';
import '../../../css/chat-stage.css';
import './components/mai-button';
import './components/mai-tag';
import './components/mai-icon';
import './components/mai-input';
import './components/mai-textarea';
import './components/mai-thinking';
import './components/mai-image-grid';
import './components/mai-dialog';
import './components/mai-avatar';
import './components/mai-card';
import './components/mai-file-card';
import './components/mai-error-card';
import './components/mai-composer';
import './components/mai-chat-stage';
import './components/mai-toolbar';
import './components/mai-app-shell';
import './components/mai-tabs';
import './components/mai-search';
import './components/mai-chips';
import './components/mai-toast';
import './components/mai-feeds';
import './components/mai-feed-cover';
import './components/mai-feed-expert';
import './components/mai-feed-skill';
import './components/mai-feed-connector';
import './components/mai-tooltip';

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
export { MaiImageGrid, type ImageGridItem } from './components/mai-image-grid';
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
export { createComposerAttachment, type ComposerAttachment, type ComposerAttachmentOptions, type ComposerProject, type ComposerSendState, type ComposerMention, type ComposerEditorSnapshot, type ComposerEditor, type ComposerMentionIconRenderer, type ComposerMentionIconView, MaiComposer, type ComposerVariant, type ComposerSuggestion } from './components/mai-composer';
export { MaiChatStage } from './components/mai-chat-stage';
export { MaiToolbar, type ToolbarState, type ToolbarData, type ToolbarItem, type ToolbarNavItem, type ToolbarProject, type ToolbarCollection, type ToolbarAction, type ToolbarSection, type ToolbarNavigateDetail, type ToolbarActionDetail, type ToolbarStateChangeDetail, type ToolbarGroupChangeDetail, type ToolbarBuiltinAction, type ToolbarBuiltinActionConfig, type ToolbarItemAction, type ToolbarItemRef, type ToolbarRenameDetail, type ToolbarDeleteDetail, type ToolbarShortcut, type ToolbarCollectionChangeDetail } from './components/mai-toolbar';
export { MaiAppShell } from './components/mai-app-shell';
export { MaiTabs } from './components/mai-tabs';
export { MaiTab } from './components/mai-tab';
export { MaiSearch } from './components/mai-search';
export { MaiChip, type ChipSelectDetail } from './components/mai-chip';
export { MaiChips } from './components/mai-chips';
export {
  MaiToast,
  toast,
  type MaiToastAction,
  type MaiToastActionDetail,
  type MaiToastApi,
  type MaiToastConfig,
  type MaiToastDismissDetail,
  type MaiToastDismissReason,
  type MaiToastOpenChangeDetail,
  type MaiToastOptions,
  type MaiToastPosition,
  type MaiToastScope,
  type MaiToastType,
} from './components/mai-toast';
export { MaiFeeds, type CoverSize, type FeedsPreset } from './components/mai-feeds';
export {
  MaiFeedCover,
  feedCoverMotionCandidates,
  probeFeedCoverMotion,
} from './components/mai-feed-cover';
export { MaiFeedExpert } from './components/mai-feed-expert';
export { MaiFeedSkill, type FeedSkillState } from './components/mai-feed-skill';
export { MaiFeedConnector, type FeedConnectorState } from './components/mai-feed-connector';
export {
  MaiTooltip,
  type MaiTooltipOpenChangeDetail,
  type TooltipAlign,
  type TooltipAppearance,
  type TooltipOpenReason,
  type TooltipSide,
} from './components/mai-tooltip';
export { ICON_CATALOG, type IconCatalogItem } from './icons/catalog';
export { ICON_COUNT, ICON_GLYPHS, ICON_PROJECT_ID } from './icons/glyphs';
export {
  getLocale,
  normalizeLocale,
  setLocale,
  subscribeLocale,
  t,
  type MaiLocale,
  type MaiMessageParams,
} from './i18n';
