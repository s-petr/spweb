import { splitQuery } from '../format/format-url.ts'

export function detectUrl(input: string, willCleanupString = false) {
  if (/\s/.test(input.trim())) return 0

  const { url, query, hasQuestionMark } = splitQuery(input, willCleanupString)
  if (!query.includes('=') || /[\r\n<>"`]/.test(query)) return 0

  const querySplit = query.split('&')
  const queryParams =
    url || hasQuestionMark
      ? querySplit.filter(
          (queryParam) => queryParam !== '' && !queryParam.startsWith('=')
        )
      : querySplit
  if (!queryParams.length) return 0
  if (
    !queryParams.every((queryParam) => /^[\w.%+~[\]-]+=(?!=)/.test(queryParam))
  )
    return 0
  if (url || hasQuestionMark) return 98
  if (queryParams.length > 1 || /%[\da-f]{2}/i.test(query)) return 90
  return 40
}
