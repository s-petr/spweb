import { XMLParser } from 'fast-xml-parser'

import { formatWithPrettier } from './format-prettier.ts'

export async function formatXml(input: string, willConvertToJson = false) {
  if (!/<[\p{L}_:][^<>]*>/u.test(input)) throw new Error('Not valid XML')
  if (!willConvertToJson) return formatWithPrettier(input, 'xml')

  const parser = new XMLParser({ ignoreAttributes: false })
  const data = parser.parse(input)
  delete data['?xml']
  return JSON.stringify(data, null, 2)
}
