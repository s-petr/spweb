import { formatHtml } from '../../lib/format/format-html.ts'
import { testDetection, testRejection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

testDetection('html', 'a paragraph', '<p>Hello</p>')

testRejection('html', 'json-valid', '{"name":"Alice"}')

test('html rejects plain text and comparisons without markup', async () => {
  await assert.rejects(formatHtml('plain text'), /Not valid HTML/)
  await assert.rejects(formatHtml('a < b && c > d'), /Not valid HTML/)
})

testDetection(
  'html',
  'an embedded stylesheet',
  '<style>.note{color:red}</style>'
)

testDetection(
  'html',
  'a script containing JSON',
  '<script type="application/json">{"id":1}</script>'
)

testDetection(
  'html',
  'a self-closing input that also parses as JSX',
  '<input type="text" />'
)
