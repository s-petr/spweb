export function detectPhp(input: string) {
  if (input.startsWith('<') && /<\?(?:php\b|=)/i.test(input)) return 99
  if (
    /^(?:echo\s|\$\w+\s*(?:->|\?->)|(?:public|private|protected)\s+function\b)/.test(
      input
    )
  )
    return 85
  if (/^\$\w+\s*=/.test(input)) return 45
  return 0
}
