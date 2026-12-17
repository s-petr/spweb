export function detectGraphql(input: string) {
  const start = input
    .replace(/^(?:#[^\n]*\n\s*)+/, '')
    .replace(/^(?:"""[\s\S]*?"""|"(?:\\.|[^"\\])*")\s*/, '')
  if (/^(?:query|mutation|subscription|fragment)\b[^;{]*\{/.test(start))
    return 97

  if (/^(?:interface|enum)\s+\w+\s*\{/.test(start))
    return /!|:\s*(?:ID|String|Int|Float|Boolean)\b/.test(start) ? 97 : 85
  if (/^type\s+\w+\s*=/.test(start)) return 0
  if (/^(?:schema\s*[{@]|extend\s+|directive\s+@)/.test(start)) return 97
  if (/^(?:type|input|scalar|union|enum|interface)\s+\w+/.test(start)) return 97

  if (/^\{\s*\w+\s*:/.test(start) && !/^\{\s*\w+\s*:\s*\w+\s*[({@]/.test(start))
    return 0
  if (/^\{\s*(?:[a-z_]|\.\.\.|#)/i.test(start)) return 90
  return 0
}
