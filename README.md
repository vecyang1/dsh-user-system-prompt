# DSH User System Prompt

[![npm version](https://img.shields.io/npm/v/dsh-user-system-prompt)](https://www.npmjs.com/package/dsh-user-system-prompt) · [简体中文](README.zh-CN.md)

A global **System prompt** field for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness). It appends your own instructions to every agent's system prompt and stores them in the profile through the normal DSH Host settings service.

## What it does

- adds a **System prompt** row under **Settings → General**;
- appends the saved text after the harness prompt rather than replacing it;
- applies to every agent in the profile, including subagents;
- reads the live value at every model step, so an edit takes effect from the next step;
- preserves user text literally, including `{{...}}`;
- persists across restarts and is shared by authenticated browsers on that profile.

The client also provides an inline editor with preview, character count, Save, Clear, and Cancel. Saves are revision-checked: if another window changes the value while an editor is open, the save is refused and the draft is kept. The primary action becomes **Overwrite** after the editor refreshes the revision, so a conflicting save cannot loop silently.

## Install

Requires DeepSeek Harness `^0.3.0-rc.3`.

### From GitHub

For a Web profile:

```bash
dsh plugin --profile web add github:vecyang1/dsh-user-system-prompt
```

For DSH Desktop, fully quit the app first so it is not writing the profile concurrently, then run:

```bash
dsh plugin --profile desktop add github:vecyang1/dsh-user-system-prompt
```

Reopen DSH and go to **Settings → General → System prompt**.

You can also clone this repository and use **Plugins → Add plugin** in the Desktop app to add the local directory.

### From npm

Install [dsh-user-system-prompt](https://www.npmjs.com/package/dsh-user-system-prompt) by package name.

For a Web profile:

```bash
dsh plugin --profile web add dsh-user-system-prompt
```

For DSH Desktop, fully quit the app first, then run:

```bash
dsh plugin --profile desktop add dsh-user-system-prompt
```

### From a local checkout

```bash
dsh plugin --profile web add /absolute/path/to/dsh-user-system-prompt
```

Restart or reload the profile if DSH asks to. The plugin is a bundle, so `dsh plugin` performs dependency installation and selects the bundle in one step.

## Use

1. Open **Settings → General**.
2. Choose **Add** next to **System prompt**.
3. Enter the instructions and choose **Save**. **Clear** removes the override.

The same row is labelled **系统提示词** under **设置 → 通用设置** in Chinese.

For a profile without the Settings UI, set the same field through the profile's Cordis overlay:

```yaml
- id: user-system-prompt
  config:
    prompt: |
      Lead with the conclusion, then give the supporting detail.
```

The value is stored as the `prompt` field of the `user-system-prompt` entry. Its default is empty and its maximum is 16,000 UTF-16 code units. Leading and trailing whitespace is trimmed before the text is appended to the system prompt.

## Behavior

- **Host:** registers one unscoped prompt section named `user:system-prompt` at order `10300`, after the deployment persona suffix, and marks it `interpolate: false`.
- **Client:** contributes one `settings.general.item` row with id `user-system-prompt` and order `18`, plus English and Chinese strings.
- **Persistence:** uses DSH Host settings forms for the active profile. It adds no HTTP endpoint, browser `localStorage`, or session event type.
- **Limits:** drafts over 16,000 UTF-16 code units stay in the editor, show an explicit limit error, and cannot be saved. The value is never silently truncated.
- **Clear:** uses `unset` on this profile's override. If a lower configuration layer sets `prompt`, that inherited text remains active and is shown.
- **Human-only:** no agent tool can change the setting.

## Limitations

- The setting is global for the profile, not per project or per session.
- A prompt section with `complete: true` still replaces the assembled prompt for its scope, so this appended section is not included there.
- This is not a prompt library or per-agent workbench. [dsh-project-system-prompt](https://github.com/hyudryu/Deepseek-Harness-Customized/tree/main/Custom%20Plugins/project-system-prompt) and [dsh-plugin-prompt-tool](https://www.npmjs.com/package/dsh-plugin-prompt-tool) cover different, larger scopes.

## Development

```bash
pnpm install
pnpm test
node --check index.js
node --check client.js
```

The six tests cover the config schema and length cap, literal section registration, the generated-settings opt-out, the browser bundle's dictionaries and settings row, and package/display-resource metadata. The exact checks run against the running DSH profile are recorded in [VERIFICATION.md](VERIFICATION.md).

## Design notes

- Uses the documented `ctx.systemPrompt.section` extension point instead of replacing the whole assembly waterfall.
- `interpolate: false` prevents literal braces in user-authored instructions from breaking prompt interpolation.
- The Host stays active when the optional Settings service is absent, so headless and SDK profiles still receive the configured prompt.

## License

[MIT](LICENSE) © 2026 vecyang1
