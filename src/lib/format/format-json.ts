import { jsonrepair } from 'jsonrepair'

const jsonTokenizer =
  /("(?:\\.|[^"\\])*")(\s*:)?|\{\s*\}|\[\s*\]|[{}\[\],]|\s+/g

export function formatJson(input: string, replacePlus = false) {
  JSON.parse(input)

  let indent = ''
  return input.replace(jsonTokenizer, (token, quoted, colon) => {
    if (quoted) {
      const value: string = JSON.parse(quoted)
      if (colon) return JSON.stringify(value) + ': '
      return JSON.stringify(replacePlus ? value.replace(/\+/g, ' ') : value)
    }
    if (token === '{' || token === '[') {
      indent += '  '
      return token + '\n' + indent
    }
    if (token === '}' || token === ']') {
      indent = indent.slice(2)
      return '\n' + indent + token
    }
    if (token === ',') return ',\n' + indent
    return token.replace(/\s+/g, '')
  })
}

export function formatBrokenJson(input: string, replacePlus = false) {
  return formatJson(jsonrepair(input), replacePlus)
}
