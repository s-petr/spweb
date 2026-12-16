import type { InputDataType } from '../input-type-label.ts'
import { detectCss } from './css.ts'
import { detectJs, detectTs } from './js-ts.ts'
import { detectBrokenJson, detectJson } from './json.ts'
import { detectHtml, detectXml } from './markup.ts'
import { detectPhp } from './php.ts'
import { detectUrl } from './url.ts'
import { detectYaml } from './yaml.ts'

export type SnippetType = Exclude<InputDataType, 'unknown' | 'ai'>

export function rankCandidates(
  input: string,
  supportsSelector?: (selector: string) => boolean,
  urlInput = input
) {
  const text = input.trim()
  const js = detectJs(text)
  const ts = detectTs(text)
  const candidates: [SnippetType, number][] = [
    ['json-valid', detectJson(text)],
    ['json-broken', detectBrokenJson(text)],
    ['php', detectPhp(text)],
    ['html', detectHtml(text)],
    ['xml', detectXml(text)],
    ['css', detectCss(text, supportsSelector)],
    ['url', detectUrl(urlInput.trim())],
    ['yaml', detectYaml(text)],
    ['js', js],
    ['ts', ts || (js ? 10 : 0)]
  ]

  return candidates
    .filter(([, score]) => score > 0)
    .sort(([, a], [, b]) => b - a)
    .map(([type]) => type)
}
