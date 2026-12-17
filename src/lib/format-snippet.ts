import { type SnippetType, sortByScore } from './detect/score.ts'
import { formatHtml } from './format/format-html.ts'
import { formatBrokenJson, formatJson } from './format/format-json.ts'
import { formatPhp } from './format/format-php.ts'
import { formatWithPrettier } from './format/format-prettier.ts'
import { formatUrl, tryCleanUpString } from './format/format-url.ts'
import { formatXml } from './format/format-xml.ts'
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

  const getText = () => (willCleanupString ? tryCleanUpString(input) : input)

  const formatters: Record<SnippetType, () => string | Promise<string>> = {
    'json-valid': () => formatJson(getText(), willCleanupString),
    'json-broken': () => formatBrokenJson(getText(), willCleanupString),
    php: () => formatPhp(getText()),
    html: () => formatHtml(getText()),
    xml: () => formatXml(getText(), willConvertToJson),
    js: () => formatWithPrettier(input, 'babel'),
    ts: () => formatWithPrettier(input, 'typescript'),
    css: () => formatWithPrettier(input, 'css'),
    yaml: () => formatWithPrettier(input, 'yaml'),
    url: () => formatUrl(input, willCleanupString, willConvertToJson)
  }

  const auto = !override || override === 'unknown'
  const candidates: SnippetType[] = auto
    ? sortByScore(input, { willCleanupString, supportsSelector })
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
