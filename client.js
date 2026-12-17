window.__ModuleLoader__.load({
  id: 'dsh-user-system-prompt',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'user-system-prompt'
    const NAMESPACE = 'user-system-prompt'
    const MAX_LENGTH = 16000
    const TITLE_ID = 'dsh-user-system-prompt-title'
    const TEXT_ID = 'dsh-user-system-prompt-text'
    const HELP_ID = 'dsh-user-system-prompt-help'
    const STATE_ID = 'dsh-user-system-prompt-state'
    const LIMIT_ID = 'dsh-user-system-prompt-limit'

    const dictionaries = {
      zh: {
        title: '系统提示词',
        description: '为所有 Agent 的系统提示词追加一段自定义指令。',
        'action.add': '添加',
        'action.edit': '编辑',
        'action.save': '保存',
        'action.saving': '保存中…',
        'action.overwrite': '覆盖保存',
        'action.cancel': '取消',
        'action.clear': '清空',
        'aria.add': '添加系统提示词',
        'aria.edit': '编辑系统提示词',
        'field.label': '系统提示词内容',
        placeholder: '例如：始终保持回复简洁，先给结论。',
        'hint.scope': '追加到 harness 系统提示词之后，对所有 Agent（含子 Agent）生效，从下一次模型步骤开始使用。若某个预设定义了完整系统提示词，仍以该预设为准。',
        'hint.shortcuts': '⌘/Ctrl+Enter 保存 · Esc 取消',
        counter: '{count} / {max}',
        'state.loading': '正在读取当前提示词…',
        'state.unavailable': '设置不可用：未能读取当前提示词。',
        'state.readOnly': '当前配置为只读。',
        'state.empty': '未设置。',
        'state.active': '已设置 · {count} 字符',
        'notice.saved': '已保存。下一次模型步骤起生效。',
        'error.save': '保存失败。提示词可能已在其他窗口被修改，或当前配置不可写。',
        'error.conflict': '提示词已在其他窗口被修改。草稿已保留；点击「覆盖保存」替换较新的内容。',
        'error.tooLong': '提示词超过上限 {over} 字符（上限 {max}）。',
      },
      en: {
        title: 'System prompt',
        description: "Add extra instructions to every agent's system prompt.",
        'action.add': 'Add',
        'action.edit': 'Edit',
        'action.save': 'Save',
        'action.saving': 'Saving…',
        'action.overwrite': 'Overwrite',
        'action.cancel': 'Cancel',
        'action.clear': 'Clear',
        'aria.add': 'Add system prompt',
        'aria.edit': 'Edit system prompt',
        'field.label': 'System prompt text',
        placeholder: 'For example: Always keep replies concise and lead with the conclusion.',
        'hint.scope': 'Appended after the harness prompt. Applies to every agent, including subagents, from the next model step. A preset that defines a complete system prompt still takes precedence.',
        'hint.shortcuts': '⌘/Ctrl+Enter saves · Esc cancels',
        counter: '{count} / {max}',
        'state.loading': 'Reading the current prompt…',
        'state.unavailable': 'Settings unavailable: the current prompt could not be read.',
        'state.readOnly': 'This profile is read-only.',
        'state.empty': 'Not set.',
        'state.active': 'Active · {count} characters',
        'notice.saved': 'Saved. Applies from the next model step.',
        'error.save': 'Could not save. The prompt may have changed in another window, or the profile is read-only.',
        'error.conflict': 'The prompt changed in another window. Your draft is kept; select Overwrite to replace the newer prompt.',
        'error.tooLong': 'Too long by {over} characters; the limit is {max}.',
      },
    }

    const CSS = `
.dsp-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 22px;
}
.dsp-row *, .dsp-row *::before, .dsp-row *::after {
  box-sizing: border-box;
}
.dsp-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}
.dsp-main {
  min-width: 0;
  flex: 1;
}
.dsp-title {
  margin: 0;
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: var(--dsw-alias-label-primary);
}
.dsp-description {
  margin: 4px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-state {
  margin: 6px 0 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-preview {
  display: -webkit-box;
  margin-top: 8px;
  padding: 8px 10px;
  overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.dsp-button {
  appearance: none;
  flex: none;
  height: 36px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  padding: 0 12px;
  white-space: nowrap;
  cursor: pointer;
}
.dsp-button:hover:not(:disabled) {
  background: var(--dsw-alias-interactive-bg-hover);
}
.dsp-button:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsp-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.dsp-primary {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary));
  color: var(--dsw-alias-label-primary-foreground);
}
.dsp-primary:hover:not(:disabled) {
  background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary));
}
.dsp-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.dsp-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-textarea {
  width: 100%;
  min-height: 144px;
  resize: vertical;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
}
.dsp-textarea::placeholder {
  color: var(--dsw-alias-label-tertiary, var(--dsw-alias-label-secondary));
}
.dsp-textarea:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsp-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
}
.dsp-hint {
  flex: 1 1 260px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}
.dsp-count {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.dsp-notice {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-error {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 18px;
}
.dsp-shortcuts {
  margin-top: 2px;
}
@media (max-width: 767px) {
  .dsp-head {
    gap: 12px;
  }
}
`

    function createRow(form) {
      const subscribe = listener => form.subscribe(listener)
      const getSnapshot = () => form.getSnapshot()

      return function UserSystemPromptRow(props) {
        const t = props.t
        const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
        const [editing, setEditing] = React.useState(false)
        const [draft, setDraft] = React.useState('')
        const [busy, setBusy] = React.useState(false)
        const [error, setError] = React.useState(null)
        const [conflict, setConflict] = React.useState(false)
        const [saved, setSaved] = React.useState(false)
        const fieldRef = React.useRef(null)
        const triggerRef = React.useRef(null)
        const revisionAtOpen = React.useRef(undefined)
        const editingSeen = React.useRef(false)

        React.useEffect(() => {
          if (editing) {
            editingSeen.current = true
            fieldRef.current?.focus()
          } else if (editingSeen.current) {
            editingSeen.current = false
            triggerRef.current?.focus()
          }
        }, [editing])

        const status = snapshot?.status
        const ready = status === 'ready'
        const writable = ready && snapshot?.writable === true
        const stored = ready && snapshot?.value && typeof snapshot.value.prompt === 'string'
          ? snapshot.value.prompt.trim()
          : ''
        const draftText = draft.trim()
        const dirty = draftText !== stored
        const disabled = !writable
        const overLimit = draft.length > MAX_LENGTH

        const beginEdit = () => {
          revisionAtOpen.current = snapshot?.revision
          setDraft(stored)
          setError(null)
          setConflict(false)
          setSaved(false)
          setEditing(true)
        }

        const cancel = () => {
          if (busy) return
          setEditing(false)
          setError(null)
          setConflict(false)
        }

        const save = async () => {
          if (busy || disabled || !dirty || overLimit) return
          setBusy(true)
          setError(null)
          setSaved(false)
          try {
            const ops = draftText === ''
              ? [{ op: 'unset', path: ['prompt'] }]
              : [{ op: 'set', path: ['prompt'], value: draftText }]
            const ok = await form.mutate(ops, revisionAtOpen.current)
            if (!ok) {
              const latest = form.getSnapshot()
              if (latest?.status === 'ready' && latest.revision !== revisionAtOpen.current) {
                revisionAtOpen.current = latest.revision
                setConflict(true)
                setError(t('error.conflict'))
              } else {
                setError(t('error.save'))
              }
              return
            }
            setConflict(false)
            setEditing(false)
            setSaved(true)
          } catch (reason) {
            console.error('user-system-prompt: save failed', reason)
            setError(t('error.save'))
          } finally {
            setBusy(false)
          }
        }

        const onKeyDown = event => {
          if (event.nativeEvent?.isComposing) return
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            cancel()
          } else if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
            event.preventDefault()
            void save()
          }
        }

        const stateText = status === 'loading'
          ? t('state.loading')
          : status !== 'ready'
            ? t('state.unavailable')
            : !snapshot?.writable
              ? t('state.readOnly')
              : stored === ''
                ? t('state.empty')
                : t('state.active', { count: stored.length })

        return h(React.Fragment, null,
          h('style', { dangerouslySetInnerHTML: { __html: CSS } }),
          h('div', { className: 'dsp-row' },
            h('div', { className: 'dsp-head' },
              h('div', { className: 'dsp-main' },
                h('div', { className: 'dsp-title', id: TITLE_ID }, t('title')),
                h('div', { className: 'dsp-description' }, t('description')),
                !editing
                  ? h('div', { className: 'dsp-state', id: STATE_ID, role: 'status', 'aria-live': 'polite' }, stateText)
                  : null,
                !editing && ready && stored !== ''
                  ? h('div', {
                    className: 'dsp-preview',
                    'aria-hidden': true,
                    title: stored,
                  }, stored)
                  : null,
              ),
              !editing
                ? h('button', {
                  type: 'button',
                  ref: triggerRef,
                  className: 'dsp-button',
                  disabled: disabled || busy,
                  'aria-label': stored === '' ? t('aria.add') : t('aria.edit'),
                  'aria-describedby': STATE_ID,
                  onClick: beginEdit,
                }, stored === '' ? t('action.add') : t('action.edit'))
                : null,
            ),
            editing
              ? h('div', { className: 'dsp-editor', onKeyDown },
                h('label', { className: 'dsp-label', htmlFor: TEXT_ID }, t('field.label')),
                h('textarea', {
                  id: TEXT_ID,
                  ref: fieldRef,
                  className: 'dsp-textarea',
                  value: draft,
                  rows: 8,
                  placeholder: t('placeholder'),
                  disabled: busy || disabled,
                  'aria-describedby': overLimit ? `${HELP_ID} ${LIMIT_ID}` : HELP_ID,
                  'aria-keyshortcuts': 'Control+Enter Meta+Enter Escape',
                  'aria-invalid': overLimit ? true : undefined,
                  onChange: event => {
                    setDraft(event.target.value)
                    setError(null)
                    setSaved(false)
                  },
                }),
                h('div', { className: 'dsp-foot' },
                  h('div', { className: 'dsp-hint', id: HELP_ID },
                    h('div', null, t('hint.scope')),
                    h('div', { className: 'dsp-shortcuts' }, t('hint.shortcuts')),
                  ),
                  h('div', { className: 'dsp-actions' },
                    h('span', { className: 'dsp-count' }, t('counter', { count: draft.length, max: MAX_LENGTH })),
                    stored !== '' && draftText !== ''
                      ? h('button', {
                        type: 'button',
                        className: 'dsp-button',
                        disabled: busy,
                        onClick: () => {
                          setDraft('')
                          setError(null)
                          setSaved(false)
                          fieldRef.current?.focus()
                        },
                      }, t('action.clear'))
                      : null,
                    h('button', {
                      type: 'button',
                      className: 'dsp-button',
                      disabled: busy,
                      onClick: cancel,
                    }, t('action.cancel')),
                    h('button', {
                      type: 'button',
                      className: 'dsp-button dsp-primary',
                      disabled: busy || disabled || !dirty || overLimit,
                      onClick: () => { void save() },
                    }, busy ? t('action.saving') : conflict ? t('action.overwrite') : t('action.save')),
                  ),
                ),
                error !== null
                  ? h('div', { className: 'dsp-error', role: 'alert' }, error)
                  : null,
                overLimit
                  ? h('div', { className: 'dsp-error', id: LIMIT_ID },
                    t('error.tooLong', { over: draft.length - MAX_LENGTH, max: MAX_LENGTH }))
                  : null,
              )
              : null,
            !editing && saved
              ? h('div', { className: 'dsp-notice', role: 'status', 'aria-live': 'polite' }, t('notice.saved'))
              : null,
          ),
        )
      }
    }

    return {
      inject: ['slots', 'locale', 'configForms'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'user-system-prompt: dictionaries')
        const form = ctx.configForms.get(NAMESPACE)
        const Row = createRow(form)
        ctx.effect(() => ctx.configForms.whileServed([NAMESPACE], () =>
          ctx.slots.inject('settings.general.item', () => ctx.slots.register({
            name: 'settings.general.item',
            id: NAMESPACE,
            order: 18,
            locale: NS,
          }, Row))), 'user-system-prompt: settings row')
      },
    }
  },
})
