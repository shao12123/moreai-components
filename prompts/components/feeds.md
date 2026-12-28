在我的 MOREAI demo 里加入「资源流」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-feeds` + `mai-feed-item`（`packages/components`）
- 预览：https://shao12123.github.io/moreai-components/library/feeds.html

## 落点

灵感封面流、市场专家卡、技能/连接器短卡。搜索、空态、预览弹层、套餐卡留在页面。

## 我要改成

（写清：variant、条目字段、activate / action）

## 硬约束

1. 用 `mai-feeds` / `mai-feed-item`，`variant` 只取 `cover` / `identity` / `compact`。
2. 颜色只写 `var(--…)`。专家卡头像使用 `mark-src`，没有图片时用 `mark` 和 `mark-color`。
3. 收藏钮放 `slot="fav"`，不要做进公共状态。
4. 不要把三套卡片收成无变体的一张卡，也不要扩 `mai-card`。
