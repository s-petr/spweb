import { formatSnippet } from '../../lib/format-snippet.ts'
import { testDetection, testRejection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

testDetection('json-valid', 'a simple object', '{"name":"Alice","age":30}')

testRejection('json-valid', 'xml', '<?xml version="1.0"?><root>Hi</root>')

testDetection(
  'json-valid',
  'an array that is also a JavaScript expression',
  '[{"id":1},{"id":2}]'
)

testDetection(
  'json-valid',
  'markup and a PHP variable inside a string',
  '{"template":"<p>$name</p>"}'
)

testDetection('json-broken', 'an object with a trailing comma', '{"id":1,}')

test('JSON keeps large integers exact and unquoted', async () => {
  const result = await formatSnippet(
    '{"value":9223372036854775807,"ids":[-9223372036854775808,"9223372036854775807"]}'
  )
  assert.deepEqual(result, [
    'json-valid',
    `{
  "value": 9223372036854775807,
  "ids": [
    -9223372036854775808,
    "9223372036854775807"
  ]
}`
  ])
})

test('JSON preserves top-level numbers outside JavaScript precision', async () => {
  for (const number of [
    '9007199254740993',
    '0.1234567890123456789',
    '1e+400'
  ]) {
    assert.deepEqual(await formatSnippet(number), ['json-valid', number])
  }
})

test('JSON keeps punctuation inside escaped strings separate from nesting', async () => {
  const data = {
    'a"b': ['text }, "id": 9223372036854775807, [', {}, [], { ok: true }],
    end: null
  }
  const input = JSON.stringify(data).replace('{}', '{ }').replace('[]', '[ ]')
  assert.deepEqual(await formatSnippet(input), [
    'json-valid',
    JSON.stringify(data, null, 2)
  ])
})

test('JSON repair and cleanup preserve numbers and only replace pluses in string values', async () => {
  const result = await formatSnippet(
    '{"a+b":"hello+world","id":9223372036854775807,"n":1e+30,}',
    { willCleanupString: true }
  )
  assert.deepEqual(result, [
    'json-broken',
    `{
  "a+b": "hello world",
  "id": 9223372036854775807,
  "n": 1e+30
}`
  ])
})
