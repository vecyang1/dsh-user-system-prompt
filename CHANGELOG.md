# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses [Semantic Versioning](https://semver.org/).

## [2026-12-22] - 2026-12-22

### Documentation
- Record published npm 1.0.1 (`c62304d`)

## [1.0.1] - 2026-12-18

### Fixed

- Raised the `@deepseek-ai/schemastery` dependency range from `~3.19.0` to `^3.20.1` to match DSH 0.3.0-rc.3 and `dsh-better-sidebar`'s `>=3.20.0 <4` peer requirement. The old pin forced the profile's hoisted schemastery down to 3.19.0 and produced an unsatisfied peer dependency warning.

### Changed

- Documentation only: point the READMEs at the published npm package and show the npm install commands for Web and Desktop.
- Record the npm publication and clean-install verification in `VERIFICATION.md`.

## [1.0.0] - 2026-12-17

### Added

- Native DeepSeek Harness host + client bundle adding a global **System prompt** field under Settings → General.
- Appends the saved text as a model-facing `user:system-prompt` section for every agent, including subagents, starting at the next model step.
- Inline editor with preview, character count, Save, Clear, Cancel, loading/read-only/error states, and keyboard shortcuts.
- Revision-checked saves: edits opened before another window changes the prompt are refused and keep the draft instead of overwriting. The conflict state refreshes the revision and relabels the primary action **Overwrite**, so retry is explicit and cannot loop on a stale revision.
- Non-truncating 16,000-character limit feedback; an over-limit draft stays editable, shows the exceed amount, and cannot be saved.
- Accessible controls: labelled Add/Edit actions, state descriptions, focus restoration after save/cancel/Escape, preview hidden from the accessibility tree, shortcut metadata, and contrast-safe text.
- English and Chinese UI dictionaries, documentation, and test coverage.

### Compatibility

- Tested with DeepSeek Harness `0.3.0-rc.3` on macOS. The declared range is `engines.dsh: ^0.3.0-rc.3`.

### Verification

- `pnpm test`: 6/6 tests pass.
- The live Host config exposes a volatile `prompt` field with a 16,000-character bound and a default of empty.
- The live Client slot reports the Settings → General row `user-system-prompt` at order 18 as active.
- The installed `@deepseek-ai/dsh-system-prompt` renderer preserves literal `{{literal}}` text from the registered section.
- The configured text was observed in the model-facing system prompt of a running DSH session.
- A GitHub-spec install into the active Desktop profile completed with `application: applied` and no warnings.
- A clean `web` profile under an isolated `DSH_HOME` installed successfully with the documented `dsh plugin --profile web add github:vecyang1/dsh-user-system-prompt` command.

Visual and pointer-level verification in a browser is still pending (see `VERIFICATION.md`).
