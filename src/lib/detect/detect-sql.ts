export function stripLeadingSqlComments(input: string) {
  return input
    .trimStart()
    .replace(/^(?:--[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)+/, '')
}

export function detectSql(input: string) {
  const start = stripLeadingSqlComments(input)
  if (/^select(?=\s|\*)/i.test(start)) {
    if (/\bfrom\s+\S/i.test(start)) return 95
    if (/^select\s*(?:[\d*'"(]|\w+\s*[(,;]|current_\w+)/i.test(start)) return 85
  }
  if (
    /^explain\s+(?:analyze\s+)?(?:select|with|insert|delete|update)\b/i.test(
      start
    )
  )
    return 95
  if (/^with\s.+?\bas\s*\(/is.test(start)) return 95
  if (/^update\s.+?\bset\s+\S/is.test(start)) return 95
  if (
    /^(?:insert\s+into|delete\s+from|merge\s+into|truncate\s+table)\s+\S/i.test(
      start
    )
  )
    return 95
  if (
    /^(?:create|alter|drop)\s+(?:or\s+replace\s+)?(?:temporary\s+|unique\s+)?(?:table|view|index|schema|database|function|procedure|trigger)\s+\S/i.test(
      start
    )
  )
    return 95
  return 0
}
