import { splitQuery } from '../format/url-formatter.ts'

export function detectUrl(input: string) {
  const { url, query } = splitQuery(input)
  if (!query.includes('=') || /[\s<>"`]/.test(query)) return 0

  const pairs = query.split('&')
  if (!pairs.every((pair) => /^[\w.%+~[\]-]+=(?!=)/.test(pair))) return 0
  if (url || input.startsWith('?')) return 98
  if (pairs.length > 1 || /%[\da-f]{2}/i.test(query)) return 90
  return 40
}
