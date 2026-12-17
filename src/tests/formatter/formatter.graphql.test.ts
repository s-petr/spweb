import { formatSnippet } from '../../lib/format-snippet.ts'
import { testDetection, testRejection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

test('graphql formats a query with variables and nested selections', async () => {
  const result = await formatSnippet(
    'query User($id:ID!){user(id:$id){id name}}'
  )
  assert.deepEqual(result, [
    'graphql',
    'query User($id: ID!) {\n  user(id: $id) {\n    id\n    name\n  }\n}\n'
  ])
})

testDetection('graphql', 'a shorthand query', '{viewer{id name}}')
testDetection('graphql', 'an alias', '{me:user(id:1){name}}')
testDetection(
  'graphql',
  'a mutation after a comment',
  '# Save user\nmutation Save{save(name:"Alice"){id}}'
)
testDetection('graphql', 'a fragment', 'fragment Info on User{id name}')
testDetection('graphql', 'a schema type', 'type Query{hello:String}')
testDetection('graphql', 'a union', 'union Result = User | Error')
testDetection('ts', 'a type alias', 'type User = { name: string }')
testDetection('json-broken', 'unquoted keys', '{active:true,admin:false}')
testRejection('graphql', 'json-valid', '{"user":{"id":1}}')
