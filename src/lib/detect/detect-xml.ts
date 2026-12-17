export function detectXml(input: string) {
  if (!input.startsWith('<')) return 0
  if (/^<\?xml\b|^<[^>]+\sxmlns(?::[\w-]+)?\s*=|<!\[CDATA\[/.test(input))
    return 96
  if (/^<[\w.-]+:[\w.-]+/.test(input)) return 90
  return /^<[a-z_][\w.-]*(?=[\s/>])/i.test(input) ? 60 : 0
}
