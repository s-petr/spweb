import { cleanUpString } from '../cleanup-string.ts'

export function tryCleanUpString(input: string) {
  try {
    return cleanUpString(input)
  } catch {
    return input
  }
}

export function splitQuery(input: string, willCleanupString = false) {
  if (willCleanupString && !input.includes('=') && /%3d/i.test(input)) {
    input = tryCleanUpString(input)
  }
  input = input.trim()
  const url = /^https?:\/\/[^\s?]+(?=\?)/i.exec(input)?.[0]
  const query = url ? input.slice(url.length + 1) : input.replace(/^\?/, '')
  return { url, query, hasQuestionMark: input.startsWith('?') }
}

export function formatUrl(
  input: string,
  willCleanupString = false,
  willConvertToJson = false
) {
  const { url, query } = splitQuery(input, willCleanupString)
  const queryParams = query
    .split('&')
    .map((param) => param.split('='))
    .filter(([key, value]) => key !== '' && value !== undefined)
    .map<[string, string]>(([key, ...parts]) => {
      const value = parts.join('=')
      return willCleanupString
        ? [cleanUpString(key), cleanUpString(value.replace(/\+/g, ' '))]
        : [key, value]
    })
  if (!queryParams.length) throw new Error('Invalid URL parameters')

  if (willConvertToJson) {
    const parameters = Object.fromEntries(queryParams)
    return JSON.stringify(url ? { url, parameters } : parameters, null, 2)
  }

  const lines = queryParams.map(([key, value]) => `${key}=${value}`).join('\n')
  return url ? `URL: ${url}\n\nParameters:\n${lines}` : lines
}
