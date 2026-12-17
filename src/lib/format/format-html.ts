import { formatWithPrettier } from './format-prettier.ts'

export async function formatHtml(input: string) {
  if (!/<(?:[a-z][^>]*>|!doctype\b|!--)/i.test(input))
    throw new Error('Not valid HTML')
  return formatWithPrettier(input, 'html')
}
