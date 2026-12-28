在我的 MOREAI demo 里加入「资源流」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-feeds` + `mai-feed-item`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/feeds.html

## 落点

灵感封面流、市场专家卡、技能/连接器短卡。搜索、空态、预览弹层、套餐卡留在页面。

## 我要改成

写明 variant、封面尺寸、条目字段和 activate / action 的处理方式。

## PPT 模板尺寸

- `<mai-feeds variant="cover" size="sm">` 对应首页小卡，悬停显示标题，间距 16px。
- `<mai-feeds variant="cover" size="lg">` 对应灵感社区大卡，间距 18px。省略 size 时默认使用大卡。
- 设置 `item.cover` 和 `item.heading`。大卡可设置 `item.previews = [cover, page2, page3]`，同一份 PPT 每 1.4 秒切一页，移出恢复封面。
- 两种尺寸均为 16:9，圆角为卡高的 12%，标题 14px。收藏按钮由页面设置 `aria-pressed` 和图标，选中星标使用 `--inspire-favorite`。

## 硬约束

1. 用 `mai-feeds` / `mai-feed-item`，`variant` 只取 `cover` / `identity` / `compact`。
2. 颜色只写 `var(--…)`。专家卡头像使用 `mark-src`，没有图片时用 `mark` 和 `mark-color`。
3. 收藏钮放 `slot="fav"`，不要做进公共状态。
4. 不要把三套卡片收成无变体的一张卡，也不要扩 `mai-card`。
