/**
 * @moreai/ui 入口。注册清单里已有的组件。
 *
 *   import '@moreai/tokens/tokens.css'; // 或页面已有的 tokens/tokens.css
 *   import '@moreai/ui/ui.css';
 *   import '@moreai/ui/register';
 */
import './styles/ui.css';
import './components/mai-button';
import './components/mai-tag';
import './components/mai-icon';

export { MaiButton, type ButtonSize, type ButtonType, type ButtonVariant } from './components/mai-button';
export { MaiTag, type TagVariant } from './components/mai-tag';
export { MaiIcon, iconName, type IconSize } from './components/mai-icon';
export { ICON_CATALOG, type IconCatalogItem } from './icons/catalog';
export { ICON_COUNT, ICON_GLYPHS, ICON_PROJECT_ID } from './icons/glyphs';
