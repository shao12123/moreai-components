用 MOREAI 组件库的「系统设置」成品页制作我的设置 Demo。

## 取码

- 仓库：https://github.com/shao12123/moreai-components
- 预览：https://shao12123.github.io/moreai-components/demos/settings/index.html
- 源文件：`demos/settings/index.html`、`page.css`、`page.js`、`avatar.svg`、`providers.svg`。先看同目录 `HANDOFF.md`。
- 共享依赖：`tokens/tokens.css`、`css/base.css`、`css/shell.css`、`js/partial-sources.js`、`packages/components/dist/`。

## 我要改成

（填写产品名称、默认栏目、需要保留的设置项和示例数据。）

## 交互与约束

1. 保留应用壳、共享侧栏和二级导航。默认打开个性化，支持切换账户信息和模型提供商。
2. 个性化默认关闭。开启后可切换记忆来源，自定义行业和岗位。管理按钮打开记忆摘要。关闭个性化或没有有效记忆时显示相同空态，隐藏输入框、更新时间和删除按钮。有记忆时，底部输入框支持添加偏好和替换原文，划选正文后点击「更新」可引用选中文字并修改。允许删除前二次确认，支持空状态。
3. 保持浅色和深色模式、窄屏导航、浮动助手及键盘交互。复用组件目录中的控件和主题变量。
4. 使用虚构示例。只在浏览器中演示，避免接入生产账户或收集真实密钥。
