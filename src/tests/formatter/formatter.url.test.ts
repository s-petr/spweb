import { formatUrl } from '../../lib/format/format-url.ts'
import { testDetection, testRejection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

testDetection(
  'url',
  'a URL with query parameters',
  'https://example.com/search?q=cat&page=2'
)

testRejection('url', 'json-valid', '{"id":1}')

test('url rejects inputs without valid parameters in text and JSON modes', () => {
  for (const input of ['plain text', 'https://example.com/', '?flag&=value']) {
    assert.throws(() => formatUrl(input), /Invalid URL parameters/)
    assert.throws(() => formatUrl(input, false, true), /Invalid URL parameters/)
  }
})

testDetection(
  'url',
  'a URL with an empty key and a trailing separator',
  'https://test.com/transaction/index?page=0&brand_id[]=&=&range=&toggle_include=1&toggle_include=1&'
)

testDetection(
  'url',
  'bare parameters resembling JavaScript assignments',
  'a=1&b=2'
)

testDetection(
  'url',
  'a percent-encoded JSON value',
  'filter=%7B%22id%22%3A1%7D&page=2'
)

testDetection(
  'url',
  'a nested URL with an encoded query string',
  'https://example.com/?next=https%3A%2F%2Fexample.org%2F%3Fa%3D1'
)
