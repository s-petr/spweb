export function detectMarkdown(input: string) {
  if (/^(?:`{3,}|~{3,})/.test(input)) return 95
  if (/^---\r?\n[\s\S]*?\n---\r?\n\s*\S/.test(input)) return 96
  if (/^#{1,6}[ \t]+/.test(input)) {
    return /^#[^\n]*\n[\w.-]+:(?:\s|$)/.test(input) ? 70 : 85
  }
  if (/^(?:>|[*+]|\d+[.)]|- \[[ xX]\])[ \t]+/.test(input)) return 85

  const opening = input.split(/\r?\n[ \t]*\r?\n/, 2).join('\n\n')
  if (/^[^\n]+\n(?:={3,}|-{3,})[ \t]*$/m.test(opening)) return 70
  if (/^\|?[ \t]*:?-+:?[ \t]*\|[ \t]*:?-+/m.test(opening)) return 70
  if (/^ {0,3}(?:#{1,6}[ \t]+|`{3,}|~{3,})/m.test(opening)) return 60
  if (/\n\n(?:[-*+>]|\d+[.)])[ \t]+/.test(opening)) return 60
  if (
    /\[[^\[\]\n]*\]\([^\n)]+\)|\*\*[^*\n]+\*\*|__[^_\n]+__/.test(opening) ||
    /(?:^|\s)\*[^*\s][^*\n]*\*(?=\s|[.,!?]|$)/.test(opening)
  )
    return /^-[ \t]+/.test(opening) ? 85 : 50
  if (/\S[ \t]+`[^`\n]+`/.test(opening)) return 50
  return 0
}
