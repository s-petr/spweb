import { tryCleanUpString } from '../cleanup-string.ts'
import type { InputDataType } from '../input-type-label.ts'
import { detectCss } from './detect-css.ts'
import { detectGraphql } from './detect-graphql.ts'
import { detectHtml } from './detect-html.ts'
import { detectJs } from './detect-js.ts'
import { detectBrokenJson, detectJson } from './detect-json.ts'
import { detectMarkdown } from './detect-markdown.ts'
import { detectPhp } from './detect-php.ts'
import { detectSql } from './detect-sql.ts'
import { detectTs } from './detect-ts.ts'
import { detectUrl } from './detect-url.ts'
import { detectXml } from './detect-xml.ts'
import { detectYaml } from './detect-yaml.ts'

export type SnippetType = Exclude<InputDataType, 'unknown' | 'ai'>

type ScoreOptions = {
  willCleanupString?: boolean
  supportsSelector?: (selector: string) => boolean
}

export function sortByScore(
  input: string,
  { willCleanupString = false, supportsSelector }: ScoreOptions = {}
) {
  const text = (willCleanupString ? tryCleanUpString(input) : input).trim()

  const js = detectJs(text)
  const ts = detectTs(text)

  const candidates: [SnippetType, number][] = [
    ['json-valid', detectJson(text)],
    ['json-broken', detectBrokenJson(text)],
    ['php', detectPhp(text)],
    ['html', detectHtml(text)],
    ['xml', detectXml(text)],
    ['css', detectCss(text, supportsSelector)],
    ['url', detectUrl(input, willCleanupString)],
    ['yaml', detectYaml(text)],
    ['sql', detectSql(text)],
    ['markdown', detectMarkdown(text)],
    ['graphql', detectGraphql(text)],
    ['js', js],
    ['ts', ts || (js ? 10 : 0)]
  ]

  return candidates
    .filter(([, score]) => score > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([type]) => type)
}
