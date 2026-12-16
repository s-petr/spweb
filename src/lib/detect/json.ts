export function detectJson(input: string) {
  return /^(?:[{"\[]|-?\d|true$|false$|null$)/.test(input) ? 100 : 0
}

export function detectBrokenJson(input: string) {
  const start = input.replace(/^(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)+/, '')
  if (/^\{\s*(?:["']|[\w$.-]+\s*:|\/[/\*])/.test(start)) return 75
  if (/^\[\s*(?:[{"'\[]|-?\d|(?:true|false|null)\b)/.test(start)) return 70
  return 0
}
