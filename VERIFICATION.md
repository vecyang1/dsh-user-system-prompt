# Verification

Last checked: 2026-12-17.

Runtime: DeepSeek Harness `0.3.0-rc.3` (confirmed through the live `Runtime.getVersion` inspection and `dsh --version`), on macOS.

## Automated checks

| Check | Result |
| --- | --- |
| `pnpm test` | 6 passed, 0 failed |
| `node --check index.js` | passed |
| `node --check client.js` | passed |
| `pnpm install --frozen-lockfile` | succeeded; no lockfile change |
| npm tarball | See the release asset `dsh-user-system-prompt-1.0.0.tgz` |

## Live profile checks

The following checks used the running DSH profile and the real, installed DSH packages, not only the unit-test doubles.

- **Host settings:** `Config.listConfigs` exposes the `user-system-prompt` row with package name `dsh-user-system-prompt`. Its `prompt` field is projected as `volatile`, has a default of `""`, and a maximum length of 16,000.
- **Client registration:** `Slots.listSubTree` reports the `settings.general.item` occupant with id `user-system-prompt`, order `18`, and `active: true`.
- **Prompt assembly:** a real `renderPrompt` from the installed `@deepseek-ai/dsh-system-prompt` package rendered the section from this plugin as `Keep {{literal}} untouched.` even when a variable named `literal` was supplied. The emitted section had name `user:system-prompt`, order `10300`, and `interpolate: false`.
- **Running session:** the text stored in the profile's `prompt` field appeared in that session's model-facing system prompt.

## Not verified

- No pixel-level browser screenshot or real pointer/keyboard interaction check was completed: desktop accessibility access was unavailable and the app-access prompt timed out. The light and dark rendering, focus movement, click targets, and screen-reader output therefore still need an interactive browser check.
- The standard `web` profile was not separately exercised; the live checks ran in a Desktop profile. Both use the same bundle and code.
- The GitHub source-install command was not exercised for every package manager. The npm tarball contents are checked by packing the package.
