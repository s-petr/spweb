import { cleanUpString } from './cleanup-string.ts'
import { rankCandidates, type SnippetType } from './detect/index.ts'
import { formatHtml } from './format/html-formatter.ts'
import { formatBrokenJson, formatJson } from './format/json-formatter.ts'
import { formatPhp } from './format/php-formatter.ts'
import { formatWithPrettier } from './format/prettier.ts'
import { formatUrl } from './format/url-formatter.ts'
import { formatXml } from './format/xml-formatter.ts'
import type { InputDataType } from './input-type-label.ts'

type FormatResult = [InputDataType, string]

type FormatOptions = {
  inputDataTypeOverride?: InputDataType
  willCleanupString?: boolean
  willConvertToJson?: boolean
  signal?: AbortSignal
  supportsSelector?: (selector: string) => boolean
}

export async function formatSnippet(
  input: string,
  {
    inputDataTypeOverride: override,
    willCleanupString = false,
    willConvertToJson = false,
    signal,
    supportsSelector
  }: FormatOptions = {}
): Promise<FormatResult | undefined> {
  if (signal?.aborted) return
  if (override === 'ai') return ['ai', '']

  let text = input
  if (willCleanupString) {
    try {
      text = cleanUpString(input)
    } catch {}
  }

  const urlInput = input.includes('=') ? input : text

  const formatters: Record<SnippetType, () => string | Promise<string>> = {
    'json-valid': () => formatJson(text, willCleanupString),
    'json-broken': () => formatBrokenJson(text, willCleanupString),
    php: () => formatPhp(text),
    html: () => formatHtml(text),
    xml: () => formatXml(text, willConvertToJson),
    js: () => formatWithPrettier(input, 'babel'),
    ts: () => formatWithPrettier(input, 'typescript'),
    css: () => formatWithPrettier(input, 'css'),
    yaml: () => formatWithPrettier(input, 'yaml'),
    url: () => formatUrl(urlInput, willCleanupString, willConvertToJson)
  }

  const auto = !override || override === 'unknown'
  const candidates: SnippetType[] = auto
    ? rankCandidates(text, supportsSelector, urlInput)
    : override === 'json-broken'
      ? ['json-valid', 'json-broken']
      : [override]

  for (const type of candidates) {
    if (signal?.aborted) return
    try {
      const output = await formatters[type]()
      if (!signal?.aborted) return [type, output]
    } catch {}
  }

  if (auto && !signal?.aborted) return ['ai', '']
}
