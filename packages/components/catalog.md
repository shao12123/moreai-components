# 组件目录

只记录已经实现、并得到明确授权的公共组件。没写在这里的，不是公共组件：不要新建，也不要在页面里假装已经有。

新增或下线组件时，先得到人为明确授权，再改这一份。

| 名称 | 标签 | 描述 | 展示页 |
| --- | --- | --- | --- |
| 按钮 | `mai-button` | 操作按钮。变体 primary / secondary / outline / ghost / danger / brand-outline / danger-outline / link / danger-ghost；尺寸 md / sm / lg / icon；支持 disabled、loading（左侧 spinner+文案）、type、slot 内 16px 图标。对齐 `.btn` 与线上 `button-variants` 交集；库名 primary/danger ↔ 线上 default/destructive。不做 pill/正圆 icon。 | [library/button.html](../../library/button.html) |
| 标签 | `mai-tag` | 短状态标签。变体 neutral / brand / success / warning / error。视觉对齐 `css/base.css` 的 `.tag`，颜色只走 token。不要把标签色用到正文上。 | [library/tag.html](../../library/tag.html) |
| 图标 | `mai-icon` | iconfont 图标。内部是 svg + use。`name` 用字形类名，尺寸 sm / md / lg，单色图标继承当前文字色。字形更新见 [CHANGELOG.md](src/icons/CHANGELOG.md)。全部图标从展示页进入清单。 | [library/icon.html](../../library/icon.html) |
