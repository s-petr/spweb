import { jsonrepair } from 'jsonrepair'

export function formatJson(input: string, replacePlus = false) {
  return JSON.stringify(
    JSON.parse(input),
    replacePlus
      ? (_, value) =>
          typeof value === 'string' ? value.replace(/\+/g, ' ') : value
      : undefined,
    2
  )
}

export function formatBrokenJson(input: string, replacePlus = false) {
  return formatJson(jsonrepair(input), replacePlus)
}
