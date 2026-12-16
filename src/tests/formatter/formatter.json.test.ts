import { testDetection, testRejection } from './helpers.ts'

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
