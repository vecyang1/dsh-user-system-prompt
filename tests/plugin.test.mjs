import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import test from 'node:test'

import {
  Config,
  MAX_PROMPT_LENGTH,
  SECTION_NAME,
  SECTION_ORDER,
  apply,
  readPromptText,
} from '../index.js'

function validateConfig(input) {
  return Config['~standard'].validate(input)
}

function createHostContext({ withSettings = true } = {}) {
  const effects = []
  const injects = []
  const sections = []
  const settings = { configure: null }

  const context = {
    fiber: { id: 'test-plugin-fiber' },
    effect(effect, label) {
      const disposer = effect()
      effects.push({ label, disposer })
      return disposer
    },
    systemPrompt: {
      section(section) {
        sections.push(section)
        return () => {}
      },
    },
    inject(names, callback) {
      injects.push([...names])
      if (!withSettings) return
      callback({
        effect(effect, label) {
          const disposer = effect()
          effects.push({ label, disposer })
          return disposer
        },
        settings: {
          configure(policy, fiber) {
            settings.configure = { policy, fiber }
            return () => {}
          },
        },
      })
    },
  }

  return { context, effects, injects, sections, settings }
}

test('config schema defaults to an empty prompt and caps its length', () => {
  const empty = validateConfig({})
  assert.equal(empty.issues, undefined)
  assert.equal(empty.value.prompt.get(), '')

  const filled = validateConfig({ prompt: '  Keep replies short.  ' })
  assert.equal(filled.issues, undefined)
  assert.equal(filled.value.prompt.get(), '  Keep replies short.  ')

  const tooLong = validateConfig({ prompt: 'x'.repeat(MAX_PROMPT_LENGTH + 1) })
  assert.ok(Array.isArray(tooLong.issues))
  assert.equal(tooLong.issues.length, 1)
  assert.match(tooLong.issues[0].message, /<= 16000/)
})

test('readPromptText supports volatile and plain config values', () => {
  assert.equal(readPromptText({ prompt: { get: () => '  hello  ' } }), 'hello')
  assert.equal(readPromptText({ prompt: '  plain  ' }), 'plain')
  assert.equal(readPromptText({}), '')
  assert.equal(readPromptText({ prompt: 42 }), '')
})

test('apply registers one live, literal, global prompt section', () => {
  let prompt = '  Be concise.  '
  const fixture = createHostContext()

  apply(fixture.context, { prompt: { get: () => prompt } })

  assert.equal(fixture.sections.length, 1)
  const [section] = fixture.sections
  assert.equal(section.name, SECTION_NAME)
  assert.equal(section.order, SECTION_ORDER)
  assert.equal(section.interpolate, false)
  assert.equal(typeof section.text, 'function')
  assert.equal(section.text(), 'Be concise.')

  prompt = 'Use {{literal}} braces.'
  assert.equal(section.text(), 'Use {{literal}} braces.')

  prompt = '   '
  assert.equal(section.text(), '')
})

test('apply disables the generated settings page and tolerates missing settings', () => {
  const withSettings = createHostContext()
  apply(withSettings.context, { prompt: { get: () => 'x' } })
  assert.deepEqual(withSettings.settings.configure, {
    policy: { auto: false },
    fiber: withSettings.context.fiber,
  })
  assert.ok(withSettings.injects.some(names => names.includes('settings')))
  assert.ok(withSettings.effects.some(entry => entry.label === 'user-system-prompt: settings presentation'))

  const withoutSettings = createHostContext({ withSettings: false })
  assert.doesNotThrow(() => apply(withoutSettings.context, { prompt: { get: () => 'x' } }))
  assert.equal(withoutSettings.sections.length, 1)
})

test('client bundle registers dictionaries and the General settings row', async () => {
  const code = await readFile(new URL('../client.js', import.meta.url), 'utf8')
  let loaded
  const sandbox = {
    window: {
      __ModuleLoader__: {
        load(definition) {
          loaded = definition
        },
      },
    },
    console,
  }
  vm.runInNewContext(code, sandbox, { filename: 'client.js' })
  assert.equal(loaded?.id, 'dsh-user-system-prompt')

  const require = specifier => {
    assert.equal(specifier, 'react')
    return {}
  }
  const plugin = loaded.factory(require)

  const dictionaryRegistrations = []
  const whileServedCalls = []
  const formReads = []
  const slotInjections = []
  const registrations = []
  const effects = []
  const fakeForm = {
    subscribe: () => () => {},
    getSnapshot: () => ({ status: 'ready', writable: true, value: { prompt: '' } }),
  }

  const context = {
    effect(effect, label) {
      effects.push(label)
      return effect()
    },
    locale: {
      register(namespace, dictionaries) {
        dictionaryRegistrations.push({ namespace, dictionaries })
        return () => {}
      },
    },
    configForms: {
      get(namespace) {
        formReads.push(namespace)
        return fakeForm
      },
      whileServed(namespaces, register) {
        whileServedCalls.push([...namespaces])
        return register(new Set(namespaces))
      },
    },
    slots: {
      inject(name, callback) {
        slotInjections.push(name)
        return callback()
      },
      register(options, component) {
        registrations.push({ options, component })
        return () => {}
      },
    },
  }

  assert.deepEqual(Array.from(plugin.inject), ['slots', 'locale', 'configForms'])
  plugin.apply(context)

  assert.equal(formReads.length, 1)
  assert.equal(formReads[0], 'user-system-prompt')
  assert.deepEqual(whileServedCalls, [['user-system-prompt']])

  assert.equal(dictionaryRegistrations.length, 1)
  const { namespace, dictionaries } = dictionaryRegistrations[0]
  assert.equal(namespace, 'user-system-prompt')
  assert.deepEqual(Object.keys(dictionaries.zh).sort(), Object.keys(dictionaries.en).sort())
  for (const key of Object.keys(dictionaries.zh)) {
    assert.notEqual(dictionaries.zh[key].trim(), '')
    assert.notEqual(dictionaries.en[key].trim(), '')
    assert.deepEqual(
      [...dictionaries.zh[key].matchAll(/\{([^}]+)\}/g)].map(match => match[1]).sort(),
      [...dictionaries.en[key].matchAll(/\{([^}]+)\}/g)].map(match => match[1]).sort(),
      `placeholder mismatch for ${key}`,
    )
  }

  assert.deepEqual(slotInjections, ['settings.general.item'])
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].options.name, 'settings.general.item')
  assert.equal(registrations[0].options.id, 'user-system-prompt')
  assert.equal(registrations[0].options.order, 18)
  assert.equal(registrations[0].options.locale, 'user-system-prompt')
  assert.equal(typeof registrations[0].component, 'function')
  assert.ok(effects.includes('user-system-prompt: dictionaries'))
  assert.ok(effects.includes('user-system-prompt: settings row'))
})

test('bundle metadata, README fallback, icon, and client limit agree', async () => {
  const manifest = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(manifest.name, 'dsh-user-system-prompt')
  assert.equal(manifest.license, 'MIT')
  assert.equal(manifest.engines.dsh, '^0.3.0-rc.3')
  assert.equal(manifest.repository.url, 'git+https://github.com/vecyang1/dsh-user-system-prompt.git')
  assert.equal(manifest.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(manifest.dsh.client.platform, 'web')
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-settings'))
  assert.ok(manifest.dsh.client.inject.includes('@deepseek-ai/dsh-client-locale'))
  assert.ok(manifest.files.includes('client.js'))
  assert.ok(manifest.files.includes('README.md'))
  assert.ok(manifest.files.includes('README.zh-CN.md'))
  assert.ok(manifest.files.includes('CHANGELOG.md'))
  assert.ok(manifest.files.includes('VERIFICATION.md'))
  assert.ok(manifest.files.includes('icon.svg'))
  assert.ok(!manifest.files.includes('docs'))

  for (const locale of ['en', 'zh']) {
    const copy = JSON.parse(await readFile(new URL(`../locale/${locale}.json`, import.meta.url), 'utf8'))
    assert.ok(copy.meta.title.trim() !== '')
    assert.ok(copy.meta.description.trim() !== '')
    assert.equal(copy.meta.detail, undefined)
  }

  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8')
  assert.match(readme, /^# DSH User System Prompt$/m)
  assert.match(readme, /Settings → General → System prompt/)

  const icon = await readFile(new URL('../icon.svg', import.meta.url), 'utf8')
  assert.match(icon, /^<svg\b/)
  assert.ok(Buffer.byteLength(icon) <= 256 * 1024)

  const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')
  assert.match(client, new RegExp(`const MAX_LENGTH = ${MAX_PROMPT_LENGTH}\\b`))
})
