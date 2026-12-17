import { cleanUpString } from '../cleanup-string.ts'

const PRETTIER_SETTINGS = {
  trailingComma: 'none',
  tabWidth: 2,
  semi: false,
  singleQuote: true,
  singleAttributePerLine: false,
  bracketSameLine: true,
  jsxSingleQuote: true,
  printWidth: 100,
  endOfLine: 'auto',
  xmlWhitespaceSensitivity: 'ignore',
  phpVersion: '8.4'
} as const

const pluginLoaders = {
  babel: () => import('prettier/plugins/babel'),
  typescript: () => import('prettier/plugins/typescript'),
  estree: () => import('prettier/plugins/estree'),
  html: () => import('prettier/plugins/html'),
  css: () => import('prettier/plugins/postcss'),
  yaml: () => import('prettier/plugins/yaml'),
  markdown: () => import('prettier/plugins/markdown'),
  graphql: () => import('prettier/plugins/graphql'),
  xml: () => import('@prettier/plugin-xml'),
  php: () => import('@prettier/plugin-php/standalone')
}

type PluginName = keyof typeof pluginLoaders
type FormatterName = Exclude<PluginName, 'estree'>

function embeddedFormatter(language: string): FormatterName | undefined {
  if (language !== 'estree' && Object.hasOwn(pluginLoaders, language))
    return language as FormatterName
  if (['ts', 'tsx', 'typescriptreact'].includes(language)) return 'typescript'
  if (['scss', 'less', 'less-css', 'postcss'].includes(language)) return 'css'
  if (['vue', 'angular', 'lwc', 'mjml'].includes(language)) return 'html'
  if (language === 'yml') return 'yaml'
  if (language === 'gql') return 'graphql'
  if (
    /^(?:javascript|js|jsx|node|babel-(?:flow|ts)|json(?:5|c|-stringify)?|__\w+)$/.test(
      language
    )
  )
    return 'babel'
}

function getPluginNames(formatter: FormatterName, input: string) {
  const plugins = new Set<PluginName>([formatter])

  if (formatter === 'markdown') {
    if (/^---\s/.test(input)) plugins.add('yaml')
    for (const [, language] of input.matchAll(
      /^ {0,3}(?:`{3,}|~{3,})[ \t]*([\w-]+)/gm
    )) {
      const embedded = embeddedFormatter(language.toLowerCase())
      if (embedded) plugins.add(embedded)
    }
  }

  if (formatter === 'xml') {
    for (const match of input.matchAll(
      /<([\w-]+)\b|\btype\s*=\s*"text\/([\w-]+)"/gi
    )) {
      const embedded = embeddedFormatter((match[1] ?? match[2]).toLowerCase())
      if (embedded) plugins.add(embedded)
    }
  }

  const canEmbedTemplates =
    plugins.has('babel') || plugins.has('typescript') || plugins.has('html')
  if (canEmbedTemplates && input.includes('`')) {
    if (/\b(?:gql|graphql)\b/i.test(input)) plugins.add('graphql')
    if (/\b(?:html|template)\b/i.test(input)) plugins.add('html')
    if (
      /\b(?:css|styled|styles|keyframes|createGlobalStyle|injectGlobal|extend)\b/i.test(
        input
      )
    )
      plugins.add('css')
  }

  if (plugins.has('html')) {
    if (/\sstyle\s*=/i.test(input)) plugins.add('css')
    if (/\son[\w-]+\s*=/i.test(input)) plugins.add('babel')
    for (const [, tag, attributes, body] of input.matchAll(
      /<(script|style)\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/\1\s*>/gi
    )) {
      if (!body.trim() || /\ssrc\s*=/i.test(attributes)) continue
      const lang = /\slang\s*=\s*["']?([\w.-]+)/i.exec(attributes)?.[1]
      const type = /\stype\s*=\s*["']?([\w./+-]+)/i
        .exec(attributes)?.[1]
        ?.toLowerCase()
      const embedded = lang && embeddedFormatter(lang.toLowerCase())
      if (embedded) plugins.add(embedded)
      else if (tag.toLowerCase() === 'style') plugins.add('css')
      else if (type === 'application/x-typescript') plugins.add('typescript')
      else if (type === 'text/html') plugins.add('html')
      else if (
        !type ||
        /(?:javascript|jsx|babel|json|importmap|module|speculationrules)$/.test(
          type
        )
      )
        plugins.add('babel')
    }
  }
  if ((plugins.has('css') || plugins.has('html')) && /^---/m.test(input))
    plugins.add('yaml')
  if (plugins.has('babel') || plugins.has('typescript')) plugins.add('estree')
  return plugins
}

export const formatWithPrettier = async (
  input: string,
  inputDataType: FormatterName = 'babel',
  willCleanupString: boolean = false
) => {
  if (willCleanupString) input = cleanUpString(input)

  const [prettier, modules] = await Promise.all([
    import('prettier/standalone'),
    Promise.all(
      Array.from(getPluginNames(inputDataType, input), (name) =>
        pluginLoaders[name]()
      )
    )
  ])
  const plugins = modules.map((module) => module.default)
  const output = await prettier.format(input, {
    parser: inputDataType,
    plugins,
    ...PRETTIER_SETTINGS
  })

  if (!output) throw new Error(`Input is not ${inputDataType}`)
  return output
}
