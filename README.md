# MOREAI 组件库

给不依赖设计出稿的同学用。站点三步走：

1. **整页**：在画廊找高保真成品页 →「复制 Prompt」→ 交给 AGENT 改文案  
2. **组件**：在组件画廊选零件 →「复制 Prompt」（含落点）→ 嵌进已有页  
3. **规范**：加新功能时复制规范总包 → AGENT 按 token / 落点 / 禁止项做，缺件先停不私造  

当前版本见 `version.json`。预览站（推送后）：https://shao12123.github.io/moreai-components/

## 本地打开

```bash
python3 -m http.server 8765
```

打开 [整页画廊](index.html)。顶栏：**整页** · **组件** · **规范** · **颜色与字阶**。

## Prompt 怎么用

- 整页：`prompts/*.md`（画廊卡片上复制）  
- 组件：`prompts/components/*.md`  
- 规范总包：`prompts/rules.md`  

粘贴到 AGENT 后，先填「我要改成 / 我要做的功能」，再让它按文内路径取码。

## 组件预览（一页一组件）

「组件」画廊负责找零件 + 复制 Prompt；点「打开预览」进入 `library/<name>.html`（特性演示 / 用法 / 规格）。已迁入的 Web Component（按钮、标签）在预览页用 `mai-*`；其余先用静态 `css/` class。

npm：`@moreai-carry/ui`、`@moreai-carry/tokens`。

```bash
pnpm install
pnpm build
pnpm test
```

用法见 [packages/components/README.md](packages/components/README.md)。`mai-*` 预览页需先 `pnpm build` 以加载 `packages/components/dist/`。

### 用 GitHub Actions 发 npm

工作流：[`.github/workflows/publish-npm.yml`](.github/workflows/publish-npm.yml)。有仓库 write 的同事打 tag / 手动跑 Actions 即可，不必有 npm 发布权。

1. **Trusted Publisher（推荐，必配）**：两个包 Access 页各加 GitHub Actions  
   - https://www.npmjs.com/package/@moreai-carry/tokens/access  
   - https://www.npmjs.com/package/@moreai-carry/ui/access  
   - user：`shao12123` · repo：`moreai-components` · workflow：`publish-npm.yml`  
   - 新建后 2 天内要成功发一次，否则配置过期  
2. **可选兜底**：仓库 Secret `NPM_TOKEN`  
3. 先改 `packages/*/package.json` 的 `version` 并推送，再：  
   - Actions → **Publish npm** → Run workflow，或  
   - 打 tag：`tokens-v0.1.2` / `ui-v0.1.2` / `v0.1.2`（两个都发）

## 目录

- `tokens/tokens.css`：唯一颜色、字阶、投影、壳宽  
- `css/`：按钮、输入、对话框、应用壳、对话列、设置 / 市场  
- `catalog/`：组件画廊、规范页、showcase  
- `templates/`：内部骨架（不进整页画廊）  
- `demos/`：高保真成品（`assistant-home`、`conversation-detail`）；结构示例可留仓不进成品画廊  
- `prompts/`：给人复制给 AGENT 的任务单  
- `docs/SCOPE.md` / `GOVERNANCE.md`：范围、禁止项、入库规则  

## 硬规矩（摘要）

- 颜色、阴影、圆角只写 `var(--…)`，不要写死色值  
- 思考用 `.think.paper-think`；错误用 `.net-card` + `.act-primary`「重试」（`css/error-card.css`）  
- 每条 AI 输出上方要有动态 `.ai-face`（`css/ai-face.css` + `js/ai-face.js`）和「MoreAI」；用户用 `.avatar-fallback`  

- `.kit-bar` 是预览条，不是产品界面  
- 库里没有的零件不要私造，按 [GOVERNANCE.md](GOVERNANCE.md)  

检查：

```bash
node scripts/check-colors.mjs
```

旧路径「复制模板到 demos + 写 HANDOFF」仍可用，见 [docs/DEMOS.md](docs/DEMOS.md)、[docs/HANDOFF.md](docs/HANDOFF.md)。新默认路径是画廊 → Prompt → AGENT。
