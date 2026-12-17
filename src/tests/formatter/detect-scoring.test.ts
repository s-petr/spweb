import { sortByScore } from '../../lib/detect/score.ts'
import { formatSnippet } from '../../lib/format-snippet.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

test('a URL skips unrelated code parsers', () => {
  assert.deepEqual(sortByScore('https://example.com/?q=test'), ['url'])
})

test('plain text never reaches JSON repair or YAML', async () => {
  assert.deepEqual(await formatSnippet('hello world'), ['ai', ''])
})

test('a TypeScript generic call takes priority over JS comparisons', async () => {
  const result = await formatSnippet('const item = get<string>(key)')
  assert.equal(result?.[0], 'ts')
  assert.match(result[1], /get<string>\(key\)/)
})

test('a failed JS parse can fall back to TypeScript', async () => {
  const input = 'function greet(name: string) { return name }'
  assert.deepEqual(sortByScore(input), ['js', 'ts'])
  assert.equal((await formatSnippet(input))?.[0], 'ts')
})

test('a YAML key named type is not a TypeScript declaration', async () => {
  const result = await formatSnippet(
    'type: object\nproperties:\n  name: string'
  )
  assert.equal(result?.[0], 'yaml')
})

test('a manual override bypasses scoring and disables fallback', async () => {
  const input = 'a=1'
  assert.equal((await formatSnippet(input))?.[0], 'js')
  assert.deepEqual(
    await formatSnippet(input, { inputDataTypeOverride: 'url' }),
    ['url', input]
  )
  assert.equal(
    await formatSnippet(input, { inputDataTypeOverride: 'json-valid' }),
    undefined
  )
})

test('URL cleanup preserves escaped delimiters inside a single value', async () => {
  const result = await formatSnippet('?next=a%3D1%26b%3D2&token=abc==', {
    willCleanupString: true,
    willConvertToJson: true
  })
  assert.equal(result?.[0], 'url')
  assert.deepEqual(JSON.parse(result[1]), { next: 'a=1&b=2', token: 'abc==' })
})

test('URL cleanup recognizes a fully encoded query', async () => {
  const input = encodeURIComponent('?next=a%3D1%26b%3D2&token=abc==')
  const result = await formatSnippet(input, { willCleanupString: true })
  assert.deepEqual(result, ['url', 'next=a=1&b=2\ntoken=abc=='])
  assert.equal(
    await formatSnippet(input, { inputDataTypeOverride: 'url' }),
    undefined
  )
})

test('URL cleanup recognizes spaces in fully encoded query values', async () => {
  const input =
    'https%3A%2F%2Fapi.example.com%2Fv2%2Fsearch%3Fq%3Dhello%20world%26lang%3Den%26page%3D2'
  assert.deepEqual(await formatSnippet(input, { willCleanupString: true }), [
    'url',
    'URL: https://api.example.com/v2/search\n\nParameters:\nq=hello world\nlang=en\npage=2'
  ])
})

test('URL cleanup still rejects unencoded prose after an assignment', () => {
  const candidates = sortByScore('q=hello world&lang=en', {
    willCleanupString: true
  })
  assert.ok(!candidates.includes('url'))
})

test('cleanup can reveal an encoded XML document before conversion', async () => {
  const result = await formatSnippet(
    encodeURIComponent('<?xml version="1.0"?><root>Hi</root>'),
    {
      willCleanupString: true,
      willConvertToJson: true
    }
  )
  assert.equal(result?.[0], 'xml')
  assert.deepEqual(JSON.parse(result[1]), { root: 'Hi' })
})
