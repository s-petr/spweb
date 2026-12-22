import { formatSql } from '../../lib/format/format-sql.ts'
import { formatSnippet } from '../../lib/format-snippet.ts'
import { testDetection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

test('sql formats a query and preserves placeholders and keyword case', async () => {
  const result = await formatSnippet(
    'select id,name from users where id=$1 and name=:name;'
  )
  assert.deepEqual(result, [
    'sql',
    'select\n  id,\n  name\nfrom\n  users\nwhere\n  id = $1\n  and name = :name;'
  ])
})

testDetection('sql', 'a projection without a table', 'SELECT 1')
testDetection('sql', 'an execution plan', 'EXPLAIN SELECT id FROM users')
testDetection(
  'sql',
  'a common table expression after a comment',
  '-- active users\nWITH active AS (SELECT * FROM users WHERE active=1) SELECT * FROM active'
)
testDetection('sql', 'an update', 'UPDATE users SET name=? WHERE id=?')
testDetection('sql', 'a table definition', 'CREATE TABLE users(id INT)')
testDetection('js', 'a function named select', 'select(foo)')

test('sql rejects plain text and SQL keywords inside other code or comments', async () => {
  for (const input of [
    'plain text',
    'select(foo)',
    'const q = "SELECT 1"',
    '-- SELECT 1\nhello'
  ]) {
    await assert.rejects(formatSql(input), /Not valid SQL/)
  }
})

test('sql preserves leading comments before a query', async () => {
  const result = await formatSql('  /* report */\n-- rows\nSELECT* FROM users')
  assert.match(
    result,
    /\/\* report \*\/\s+-- rows\s+SELECT\s+\*\s+FROM\s+users/
  )
})

test('manual SQL formatting accepts a clause after cleanup', async () => {
  const result = await formatSnippet('WHERE%20id%3D1', {
    inputDataTypeOverride: 'sql',
    willCleanupString: true
  })
  assert.deepEqual(result, ['sql', 'WHERE\n  id = 1'])
})
