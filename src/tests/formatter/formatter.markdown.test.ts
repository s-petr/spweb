import { sortByScore } from '../../lib/detect/score.ts'
import { formatSnippet } from '../../lib/format-snippet.ts'
import { testDetection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

test('auto mode skips markdown for plain text', () => {
  const input = 'The meeting starts at noon.\n\nPlease bring your notes.'
  assert.ok(!sortByScore(input).includes('markdown'))
})

test('auto mode skips markdown for mixed input containing a markdown snippet', async () => {
  const snippet = '## Release notes\n\n- Fixed a login issue'
  const input = [
    'Deployment started at 09:00.',
    '{"version":"1.2.0"}',
    snippet,
    '<status>complete</status>'
  ].join('\n\n')

  assert.ok(sortByScore(snippet).includes('markdown'))
  assert.ok(!sortByScore(input).includes('markdown'))
  assert.deepEqual(await formatSnippet(input), ['ai', ''])
})

testDetection(
  'markdown',
  'a heading after an introductory paragraph',
  'Here are the changes.\n\n## Release notes\n\n- Fixed a typo'
)

test('markdown formats a heading and list together', async () => {
  assert.deepEqual(await formatSnippet('#   Menu\n-   Tea\n-  Coffee'), [
    'markdown',
    '# Menu\n\n- Tea\n- Coffee\n'
  ])
})

test('markdown formats front matter and fenced GraphQL', async () => {
  const result = await formatSnippet(
    '---\ntitle:   API\n---\n~~~graphql\nquery Q{foo}\n~~~'
  )
  assert.deepEqual(result, [
    'markdown',
    '---\ntitle: API\n---\n\n```graphql\nquery Q {\n  foo\n}\n```\n'
  ])
})

testDetection('markdown', 'a link', 'See [docs](https://example.com)')
testDetection('markdown', 'a table', '|a|b|\n|---|---|\n|1|2|')
testDetection('markdown', 'a list with emphasis', '- **Tea**\n- *Coffee*')
testDetection('markdown', 'inline code', 'Run `npm test` first.')
testDetection('yaml', 'a mapping after a comment', '# config\nname: Alice')

test('manual markdown formatting accepts a list that also parses as YAML', async () => {
  const result = await formatSnippet('-   Tea\n-   Coffee', {
    inputDataTypeOverride: 'markdown'
  })
  assert.deepEqual(result, ['markdown', '- Tea\n- Coffee\n'])
})
