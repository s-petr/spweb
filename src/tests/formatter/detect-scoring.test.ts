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

test('auto mode returns decoded or cleaned plain text with whitespace intact', async () => {
  const text = '  hello world\n'
  assert.deepEqual(
    await formatSnippet(btoa(text), { willBase64Decode: true }),
    ['unknown', text]
  )
  assert.deepEqual(
    await formatSnippet(encodeURIComponent(text), { willCleanupString: true }),
    ['unknown', text]
  )
})

test('auto mode returns both transformations after all candidate parsers fail', async () => {
  const text = 'const unfinished ='
  assert.deepEqual(sortByScore(text), ['js', 'ts'])
  const result = await formatSnippet(btoa(encodeURIComponent(text)), {
    inputDataTypeOverride: 'unknown',
    willBase64Decode: true,
    willCleanupString: true
  })
  assert.deepEqual(result, ['unknown', text])
})

test('cleanup leaves manual format failures and explicit AI selection unchanged', async () => {
  const input = 'hello%20world'
  assert.equal(
    await formatSnippet(input, {
      inputDataTypeOverride: 'json-valid',
      willCleanupString: true
    }),
    undefined
  )
  assert.deepEqual(
    await formatSnippet(input, {
      inputDataTypeOverride: 'ai',
      willCleanupString: true
    }),
    ['ai', '']
  )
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

test('base64 decoding is opt-in and preserves UTF-8 before detection', async () => {
  const input = Buffer.from('{"name":"Δοκιμή"}').toString('base64')
  assert.equal(
    await formatSnippet(input, { inputDataTypeOverride: 'json-valid' }),
    undefined
  )
  const result = await formatSnippet(input, { willBase64Decode: true })
  assert.equal(result?.[0], 'json-valid')
  assert.deepEqual(JSON.parse(result[1]), { name: 'Δοκιμή' })
})

test('invalid Base64 leaves the original snippet available for cleanup', async () => {
  const result = await formatSnippet(encodeURIComponent('{"id":42}'), {
    willBase64Decode: true,
    willCleanupString: true
  })
  assert.equal(result?.[0], 'json-valid')
  assert.deepEqual(JSON.parse(result[1]), { id: 42 })
})

test('base64 decoding precedes URL cleanup and JSON conversion', async () => {
  const input = btoa(encodeURIComponent('?next=a%3D1%26b%3D2&token=abc=='))
  const result = await formatSnippet(input, {
    willBase64Decode: true,
    willCleanupString: true,
    willConvertToJson: true
  })
  assert.equal(result?.[0], 'url')
  assert.deepEqual(JSON.parse(result[1]), { next: 'a=1&b=2', token: 'abc==' })
})

test('manual JavaScript formatting receives decoded and cleaned text', async () => {
  const result = await formatSnippet(btoa(encodeURIComponent('const x=1')), {
    inputDataTypeOverride: 'js',
    willBase64Decode: true,
    willCleanupString: true
  })
  assert.deepEqual(result, ['js', 'const x = 1\n'])
})

test('url cleanup preserves escaped delimiters inside a single value', async () => {
  const result = await formatSnippet('?next=a%3D1%26b%3D2&token=abc==', {
    willCleanupString: true,
    willConvertToJson: true
  })
  assert.equal(result?.[0], 'url')
  assert.deepEqual(JSON.parse(result[1]), { next: 'a=1&b=2', token: 'abc==' })
})

test('url cleanup recognizes a fully encoded query', async () => {
  const input = encodeURIComponent('?next=a%3D1%26b%3D2&token=abc==')
  const result = await formatSnippet(input, { willCleanupString: true })
  assert.deepEqual(result, ['url', 'next=a=1&b=2\ntoken=abc=='])
  assert.equal(
    await formatSnippet(input, { inputDataTypeOverride: 'url' }),
    undefined
  )
})

test('url cleanup recognizes spaces in fully encoded query values', async () => {
  const input =
    'https%3A%2F%2Fapi.example.com%2Fv2%2Fsearch%3Fq%3Dhello%20world%26lang%3Den%26page%3D2'
  assert.deepEqual(await formatSnippet(input, { willCleanupString: true }), [
    'url',
    'URL: https://api.example.com/v2/search\n\nParameters:\nq=hello world\nlang=en\npage=2'
  ])
})

test('url cleanup still rejects unencoded prose after an assignment', () => {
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
