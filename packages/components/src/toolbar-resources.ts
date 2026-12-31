import toolbar from '../../../partials/toolbar.html?raw';
import icons from '../../../partials/toolbar-icons.svg?raw';
import upgrade from '../../../assets/toolbar/upgrade-spark.svg?raw';
import upgradeSmall from '../../../assets/toolbar/upgrade-spark-sm.svg?raw';
import avatar from '../../../assets/sidebar-user-avatar-icon.svg?raw';
import avatarDark from '../../../assets/sidebar-user-avatar-icon-dark.svg?raw';

const image = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
export const toolbarMarkup = toolbar
  .replaceAll('__ROOT__/assets/toolbar/upgrade-spark.svg', image(upgrade))
  .replaceAll('__ROOT__/assets/toolbar/upgrade-spark-sm.svg', image(upgradeSmall))
  .replaceAll('__ROOT__/assets/sidebar-user-avatar-icon.svg', image(avatar))
  .replaceAll('__ROOT__/assets/sidebar-user-avatar-icon-dark.svg', image(avatarDark));
export const toolbarIcons = icons;
