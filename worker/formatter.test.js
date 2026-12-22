import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { diff } from 'node:util'

import { FormatterTimer } from '../src/lib/formatter-timer.ts'

const MINIMUM_SIMILARITY = 95

function similarityPercent(expected, actual) {
  if (expected === actual) return 100

  const a = [...expected]
  const b = [...actual]  
  const row = Array.from({ length: a.length + 1 }, (_, i) => i)
  for (let j = 1; j <= b.length; j++) {
    let diagonal = row[0]
    row[0] = j
    for (let i = 1; i <= a.length; i++) {
      const above = row[i]
      row[i] =
        a[i - 1] === b[j - 1]
          ? diagonal
          : 1 + Math.min(diagonal, above, row[i - 1])
      diagonal = above
    }
  }

  const length = Math.max(a.length, b.length)
  return (100 * (length - row[a.length])) / length
}

function printDiff(expected, actual) {
  if (expected === actual) {
    console.log('No differences.')
    return
  }

  console.log('--- test-formatted.txt\n+++ AI response')
  let expectedLine = 1
  let actualLine = 1
  for (const [op, line] of diff(actual.split('\n'), expected.split('\n'))) {
    if (op === -1) console.log(`- ${expectedLine} | ${line}`)
    if (op === 1) console.log(`+ ${actualLine} | ${line}`)
    if (op !== 1) expectedLine++
    if (op !== -1) actualLine++
  }
}

test('AI formatter matches the reference output', async () => {
  const url = process.env.VITE_AI_FORMATTER_URL
  assert.ok(url, 'Set VITE_AI_FORMATTER_URL in .env or the environment')

  const input = await readFile(
    new URL('./test-unformatted.txt', import.meta.url),
    'utf8'
  )
  const reference = await readFile(
    new URL('./test-formatted.txt', import.meta.url),
    'utf8'
  )
  const formatterTimer = new FormatterTimer(input)
  formatterTimer.start()
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: input,
    signal: AbortSignal.timeout(180_000)
  })
  const output = await response.text()
  assert.ok(
    response.ok,
    `Formatter returned HTTP ${response.status}: ${output}`
  )
  formatterTimer.end()

  const expected = reference.replaceAll('\r\n', '\n')
  const actual = output.replaceAll('\r\n', '\n')
  printDiff(expected, actual)
  const similarity = similarityPercent(expected, actual)
  const summary = `Similarity: ${similarity.toFixed(2)}% (minimum ${MINIMUM_SIMILARITY}%)`
  console.log(summary)
  formatterTimer.print()
  assert.ok(similarity >= MINIMUM_SIMILARITY, summary)
})
