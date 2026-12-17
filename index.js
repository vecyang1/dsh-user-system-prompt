/**
 * Host half of the global user system prompt.
 *
 * The browser writes the prompt through the ordinary DSH settings form. This
 * half reads the live, volatile config value and appends it as a model-facing
 * system prompt section for every scope, including subagents.
 */
import z from '@deepseek-ai/schemastery'

export const name = 'user-system-prompt'
export const inject = ['systemPrompt']

/** Maximum prompt length shared by the Config schema and the settings editor. */
export const MAX_PROMPT_LENGTH = 16000

/** Stable section identity recorded in request/header prompts and Chat rows. */
export const SECTION_NAME = 'user:system-prompt'

/** After the harness source, Web surface, and deployment persona suffix. */
export const SECTION_ORDER = 10300

export const Config = z.object({
  prompt: z.string().max(MAX_PROMPT_LENGTH).default('').volatile(),
})

/**
 * Read the current prompt from either a resolved volatile field or a plain
 * value. Plain values keep the host testable without the Cordis loader.
 * @param config - resolved plugin config, or a plain test double.
 * @returns trimmed prompt text, or an empty string.
 */
export function readPromptText(config) {
  const field = config?.prompt
  const value = field !== null && typeof field === 'object' && typeof field.get === 'function'
    ? field.get()
    : field
  return typeof value === 'string' ? value.trim() : ''
}

/**
 * Register the global system prompt section and keep the generated settings
 * page off, because this bundle owns a purpose-built General Settings row.
 * @param ctx - plugin context.
 * @param config - resolved Config with a volatile `prompt` field.
 */
export function apply(ctx, config) {
  ctx.effect(() => ctx.systemPrompt.section({
    name: SECTION_NAME,
    order: SECTION_ORDER,
    text: () => readPromptText(config),
    // User-authored prompt text must reach the model verbatim. In particular,
    // literal {{...}} braces must not fail prompt interpolation.
    interpolate: false,
  }), 'user-system-prompt: system prompt section')

  ctx.inject(['settings'], (child) => {
    child.effect(
      () => child.settings.configure({ auto: false }, ctx.fiber),
      'user-system-prompt: settings presentation',
    )
  })
}
