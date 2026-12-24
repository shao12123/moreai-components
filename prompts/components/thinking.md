在我的 MOREAI demo 里加入「思考过程」。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 组件：`mai-thinking`（`@moreai/ui`，样式已含 thinking / ai-face）
- 脚本（生图展开 / aurora）：`js/thinking.js` → `MoreAIThinking.mount`
- 头像 /「MoreAI」标题：另挂 `library/avatar.html`（`.ai-face` + `js/ai-face.js`），不要塞进 `mai-thinking`
- Showcase：`library/thinking.html`（各态切片）
- 完整流程预览（真源）：https://shao12123.github.io/chatdemo/Thinking%E5%9C%BA%E6%99%AF.html
- 库预览：https://shao12123.github.io/moreai-components/library/thinking.html

## 落点

由对话列挂载，不要另画一套列表：

```html
<mai-thinking
  phase="running"
  open
  clock="思考中 12秒"
  stage="生成大纲"
  steps='[{"status":"done","title":"读取角色工具","note":"已完成。"},{"status":"run","title":"生成大纲...","note":"整理结构与要点。"}]'
></mai-thinking>

<!-- 步骤内生图缩略图：thumbs 里写图片 / 失败 / 生成中，首行与展开区由组件渲染，一行 4 格 -->
<mai-thinking
  phase="done"
  open
  clock="已完成 用时2分12秒"
  steps='[{"status":"done","title":"生成幻灯片图片","note":"共 10 页。","thumbs":[{"src":"cover.png","name":"Cover.png","key":"sha-cover"},{"src":"page-2.png","key":"sha-page-2"},{"status":"fail"},{"src":"page-5.png"},{"status":"run","done":2,"total":10}]}]'
></mai-thinking>
```

`phase`：`waiting` | `running` | `done`。生图只是流程中的一步：缩略图放进该步的 `thumbs`（图片 `{src,name?,key?}`、失败 `{status:"fail"}`、生成中 `{status:"run",done,total}`），首行与展开区由组件渲染，缩略图一行 4 格（含失败 / 生成中格），多余换行；图片格边框保持透明，浅色底用 `--color-brand-12`，深色底用 `--color-brand-12` 的 12% 透明混合；缩略图行数 ≥ 2 才出现展开/收起。开合 / 插删按图片身份配对：有 `key` 用 `key`（同一组内唯一，建议 sha256 或稳定路径），缺省退回 DOM 顺序下标，两者都不会把相邻图错配；中间插删时新图淡入、老图按身份滑位补位，不传 `key` 只淡入、不滑位。新图若赶上正在播放的滑位或开合，会等这一轮自然结束后再出现，不中途掐断；这段时间步骤进度文案停在已经显示的那一批，计时和阶段标题仍实时更新。只有缩略图增删或展开/收起才播放滑位。步骤态用 `mai-icon`：`jiazai` / `xiaoyan-xiao` / `guanbi-xiao`。头部开合箭头对齐 Thinking 场景单 chevron（朝右，展开旋转 90°），不用 `zhankai1`/`shouqi1`。组件不含 name / 头像行。点头部派发可取消的 `OpenChange`（`detail.open` 为下一态）。不监听则组件自己翻转 `open`；页面要受控时用 `onOpenChange` 调用 `preventDefault()`，再把 `open` 写回去。

## 我要改成

（写清：等待 / 进行中 / 完成 / 异常；步骤文案；要不要生图缩略图）

## 硬约束

1. 产品思考用步骤线，不要用 `.exec-list` / `.exec-dot`。
2. 进行中用灰弧 `.think-step-spin` + 标题扫光；不要自造蓝圈。
3. 异常结束仍用「已完成 用时…」+ 步骤 `fail` 红叉；不要红字 Stopped 头。
4. 完整多场景时序看 Thinking 场景页，不要用对话内页代替。
5. 优先 `mai-thinking`；不要只在某个 demo 的 `page.css` 私写半套。
