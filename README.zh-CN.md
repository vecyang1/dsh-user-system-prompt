# DSH 用户系统提示词

[![npm version](https://img.shields.io/npm/v/dsh-user-system-prompt)](https://www.npmjs.com/package/dsh-user-system-prompt) · [English](README.md)

为 [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness) 增加一个全局**系统提示词**输入框。它会把你的指令追加到所有 Agent 的系统提示词之后，并通过 DSH Host 自带的设置服务保存在当前 profile 中。

## 功能

- 在**设置 → 通用设置**中增加**系统提示词**一行；
- 将保存的文字追加到 harness 系统提示词之后，而不是整体替换；
- 对当前 profile 中的所有 Agent 生效，包括子 Agent；
- 每次模型步骤都会读取实时值，修改从下一步开始生效；
- 原样传递用户文本，包括 `{{...}}`；
- 重启后仍然保留，并在此 profile 的已认证浏览器之间共享。

客户端提供内联编辑器，带预览、字符计数、保存、清空和取消。保存会校验 revision：如果另一个窗口在编辑期间修改了值，保存会被拒绝且草稿会保留。编辑器刷新 revision 后，主操作会变为**覆盖保存**，避免基于旧 revision 静默循环。

## 安装

需要 DeepSeek Harness `^0.3.0-rc.3`。

### 从 GitHub 安装

Web profile：

```bash
dsh plugin --profile web add github:vecyang1/dsh-user-system-prompt
```

DSH Desktop 请先完整退出应用，避免与 CLI 同时写 profile，然后执行：

```bash
dsh plugin --profile desktop add github:vecyang1/dsh-user-system-prompt
```

重新打开 DSH，进入**设置 → 通用设置 → 系统提示词**。

也可以克隆本仓库，然后在 Desktop 应用的**插件 → 添加插件**中选择本地目录。

### 从 npm 安装

安装 [dsh-user-system-prompt](https://www.npmjs.com/package/dsh-user-system-prompt)：

Web profile：

```bash
dsh plugin --profile web add dsh-user-system-prompt
```

DSH Desktop 请先完整退出应用，然后执行：

```bash
dsh plugin --profile desktop add dsh-user-system-prompt
```

### 从本地 checkout 安装

```bash
dsh plugin --profile web add /absolute/path/to/dsh-user-system-prompt
```

如果 DSH 提示需要重启或重载，按提示操作即可。插件是一个 bundle，`dsh plugin` 会同时完成依赖安装和 bundle 选择。

## 使用

1. 打开**设置 → 通用设置**。
2. 在**系统提示词**旁选择**添加**。
3. 输入指令并选择**保存**。**清空**会移除覆盖值。

英文界面中对应 **Settings → General → System prompt**。

对于没有设置界面的 profile，可以在 profile 的 Cordis overlay 中设置同一个字段：

```yaml
- id: user-system-prompt
  config:
    prompt: |
      先给结论，再给支撑细节。
```

值保存在 `user-system-prompt` 条目的 `prompt` 字段中，默认为空，最大 16,000 个 UTF-16 code unit。追加到系统提示词前会去除首尾空白。

## 行为

- **Host：**注册一个名为 `user:system-prompt` 的全局 prompt section，order 为 `10300`，位于部署副后缀之后，并设置 `interpolate: false`。
- **Client：**新增一个 `settings.general.item` 行，id 为 `user-system-prompt`，order 为 `18`，同时提供中文和英文字符串。
- **持久化：**使用当前 profile 的 DSH Host 设置表单。不增加 HTTP 端点、浏览器 `localStorage` 或新的 session 事件类型。
- **限制：**超过 16,000 个 UTF-16 code unit 的草稿会留在编辑器里，显示明确的超限错误，且不能保存；不会静默截断。
- **清空：**对本 profile 的覆盖值执行 `unset`。如果下层配置仍设置 `prompt`，该继承值会继续生效并显示。
- **仅限人工编辑：**Agent 工具不能修改该设置。

## 限制

- 设置为 profile 全局，不支持按项目或按会话配置。
- 带有 `complete: true` 的 prompt section 仍会替换其作用域的完整提示词，因此那里不会包含这个追加 section。
- 这不是提示词库或按 Agent 编排的工作台。[dsh-project-system-prompt](https://github.com/hyudryu/Deepseek-Harness-Customized/tree/main/Custom%20Plugins/project-system-prompt) 和 [dsh-plugin-prompt-tool](https://www.npmjs.com/package/dsh-plugin-prompt-tool) 覆盖不同的、更大的使用范围。

## 开发

```bash
pnpm install
pnpm test
node --check index.js
node --check client.js
```

六个测试覆盖配置 schema 与长度上限、字面量 section 注册、关闭自动生成的设置页、浏览器 bundle 的字典与设置行，以及包和展示资源元数据。在真实 DSH profile 上执行的检查记录在 [VERIFICATION.md](VERIFICATION.md)。

## 设计说明

- 使用公开的 `ctx.systemPrompt.section` 扩展点，而不是替换整条 prompt assembly waterfall。
- `interpolate: false` 避免用户指令中的字面花括号导致 prompt 插值失败。
- 即使没有可选的 Settings 服务，Host 部分仍能工作，因此 headless 和 SDK profile 也可以使用配置的提示词。

## 许可

[MIT](LICENSE) © 2026 vecyang1
