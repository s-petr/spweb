import { formatWithPrettier } from './format-prettier.ts'

export async function formatPhp(input: string) {
  if (!/<\?(?:php\b|=)|\$\w+/i.test(input)) throw new Error('Not valid PHP')
  return formatWithPrettier(input, 'php')
}
