export function detectYaml(input: string) {
  const start = input.replace(/^(?:#[^\n]*\n\s*)+/, '')
  if (/^(?:---|%YAML)(?:\s|$)/.test(start)) return 95
  if (/^-\s+/.test(start)) return 80
  if (/^(?:[\w.-]+|"[^"\n]+"|'[^'\n]+'):(?:\s|$)/.test(start)) return 80
  return 0
}
