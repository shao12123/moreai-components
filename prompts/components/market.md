在我的 MOREAI demo 里加入「技能市场」卡片区。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/settings.css`（`.market`、`.skill-card`、`.skill-icon`、`.tabs`、`.market-search`）
- Showcase：`catalog/shell-settings.html#market`
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-settings.html#market

## 落点

放在应用壳 `.main` 里：

```
.app > .main > .market
  .market-head（标题、.tabs、搜索）
  .card-grid > .skill-card
    .skill-icon（48px）
    标题 + 描述
    添加按钮或「已添加」标签
```

## 我要改成

（写清：技能名称列表、是否演示已添加、要不要添加对话框）

## 硬约束

1. 不要改市场卡标题字号和 48px 图标尺寸。
2. 不要在卡片里接真实安装接口；demo 只做假交互。
3. 颜色只写 `var(--…)`。
