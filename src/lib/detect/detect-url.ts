import { splitQuery } from '../format/format-url.ts'

export function detectUrl(input: string, willCleanupString = false) {
  if (/\s/.test(input.trim())) return 0

  const { url, query, hasQuestionMark } = splitQuery(input, willCleanupString)
  if (!query.includes('=') || /[\r\n<>"`]/.test(query)) return 0

  const pairs = query.split('&')
  if (!pairs.every((pair) => /^[\w.%+~[\]-]+=(?!=)/.test(pair))) return 0
  if (url || hasQuestionMark) return 98
  if (pairs.length > 1 || /%[\da-f]{2}/i.test(query)) return 90
  return 40
}
