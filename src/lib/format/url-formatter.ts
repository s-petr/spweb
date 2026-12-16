import { cleanUpString } from '../cleanup-string.ts'

export function splitQuery(input: string) {
  const url = /^https?:\/\/[^\s?]+(?=\?)/i.exec(input)?.[0]
  const query = url ? input.slice(url.length + 1) : input.replace(/^\?/, '')
  return { url, query }
}

export function formatUrl(
  input: string,
  willCleanupString: boolean,
  willConvertToJson: boolean
) {
  const { url, query } = splitQuery(input.trim())
  const pairs: [string, string][] = []
  for (const pair of query.split('&')) {
    const separator = pair.indexOf('=')
    if (separator <= 0) continue
    const key = pair.slice(0, separator)
    const value = pair.slice(separator + 1)
    pairs.push(
      willCleanupString
        ? [cleanUpString(key), cleanUpString(value.replace(/\+/g, ' '))]
        : [key, value]
    )
  }
  if (!pairs.length) throw new Error('Invalid URL parameters')

  if (willConvertToJson) {
    const parameters = Object.fromEntries(pairs)
    return JSON.stringify(url ? { url, parameters } : parameters, null, 2)
  }

  const lines = pairs.map(([key, value]) => `${key}=${value}`).join('\n')
  return url ? `URL: ${url}\n\nParameters:\n${lines}` : lines
}
