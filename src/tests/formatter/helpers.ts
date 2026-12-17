/// <reference types="node" />

import type { SnippetType } from '../../lib/detect/score.ts'
import { formatSnippet } from '../../lib/format-snippet.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

const selectors = new Set([
  '.box',
  ':root',
  '[data-state="open"]',
  'a:hover',
  'a:focus'
])

async function detect(input: string) {
  const result = await formatSnippet(input, {
    supportsSelector: (selector) => selectors.has(selector)
  })
  assert.ok(result, 'Expected a formatter result')
  const [type, output] = result
  assert.ok(output.trim(), `No local formatter produced output for ${input}`)
  return type
}

export function testDetection(
  expected: SnippetType,
  description: string,
  input: string
) {
  test(`${expected} detects ${description}`, async () => {
    assert.equal(await detect(input), expected)
  })
}

export function testRejection(
  rejected: SnippetType,
  expected: SnippetType,
  input: string
) {
  test(`${rejected} rejects ${expected} input`, async () => {
    const result = await formatSnippet(input, {
      inputDataTypeOverride: rejected
    })
    assert.equal(result, undefined)
    assert.equal(await detect(input), expected)
  })
}
