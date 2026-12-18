# Verification

Last checked: 2026-12-18.

Runtime: DeepSeek Harness `0.3.0-rc.3` (confirmed through the live `Runtime.getVersion` inspection and `dsh --version`), on macOS.

## Automated checks

| Check | Result |
| --- | --- |
| `pnpm test` | 6 passed, 0 failed |
| `node --check index.js` | passed |
| `node --check client.js` | passed |
| `pnpm install --frozen-lockfile` | succeeded; no lockfile change |
| npm tarball | 1.0.1: 13 files, 47,351 bytes unpacked, shasum `c187e1659490ebdd129accb46ddd5514af895e50`; registry tarball matches the local pack |
| isolated `web` install | `DSH_HOME=<temp> dsh plugin --profile web add github:vecyang1/dsh-user-system-prompt` succeeded and selected the bundle |
| npm release | `dsh-user-system-prompt@1.0.0` published on 2026-12-18, then `1.0.1` (dependency fix + documentation); registry `dist-tags.latest` = `1.0.1` |
| clean npm install | `npm install dsh-user-system-prompt@1.0.1` in an empty directory installed the package with `@deepseek-ai/schemastery@3.20.1`; `import('dsh-user-system-prompt')` exposed `apply`, `inject`, `Config`, and `readPromptText` |

## Live profile checks

The following checks used the running DSH profile and the real, installed DSH packages, not only the unit-test doubles.

- **Host settings:** `Config.listConfigs` exposes the `user-system-prompt` row with package name `dsh-user-system-prompt`. Its `prompt` field is projected as `volatile`, has a default of `""`, and a maximum length of 16,000.
- **Client registration:** `Slots.listSubTree` reports the `settings.general.item` occupant with id `user-system-prompt`, order `18`, and `active: true`.
- **Prompt assembly:** a real `renderPrompt` from the installed `@deepseek-ai/dsh-system-prompt` package rendered the section from this plugin as `Keep {{literal}} untouched.` even when a variable named `literal` was supplied. The emitted section had name `user:system-prompt`, order `10300`, and `interpolate: false`.
- **Running session:** the text stored in the profile's `prompt` field appeared in that session's model-facing system prompt.
- **GitHub install:** `plugin_manager install_bundle` with `github:vecyang1/dsh-user-system-prompt` returned `stage: "enable"`, `application: "applied"`, `version: "1.0.0"`, and no warnings. The installed dependency resolves from the profile's `node_modules/dsh-user-system-prompt`.
- **Migration:** the earlier local test dependency was removed, the profile's saved `user-system-prompt` override was retained, and the configured text was visible again after the GitHub install. The stale local symlink was removed.

## Not verified

- No pixel-level browser screenshot or real pointer/keyboard interaction check was completed: desktop accessibility access was unavailable and the app-access prompt timed out. The light and dark rendering, focus movement, click targets, and screen-reader output therefore still need an interactive browser check.
- The standard `web` profile was not separately exercised; the live checks ran in a Desktop profile. Both use the same bundle and code.
