在我的 MOREAI demo 里加入「设置区块」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 样式：`css/settings.css`
- Showcase：`catalog/shell-settings.html`
- 模板：`templates/settings-block/index.html`
- 预览：https://shao12123.github.io/moreai-components/catalog/shell-settings.html

## 落点

放在应用壳 `.main` 里：

```
.app > .main > .settings
  .settings-head
  .panel
    .panel-head
    .setting-list > .setting-row
```

一次只做一个区块（例如只做模型供应商），不要塞整棵设置树。

## 我要改成

（写清：区块标题、条目、要不要空/加载/失败态、是否带对话框）

## 硬约束

1. 不要一次做账号 + 账单 + 组织等全部栏目。
2. 行内主操作仍遵守「一个主按钮」习惯；次要用 outline / ghost。
3. 颜色只写 `var(--…)`。
