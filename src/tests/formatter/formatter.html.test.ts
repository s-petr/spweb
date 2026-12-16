import { testDetection, testRejection } from './helpers.ts'

testDetection('html', 'a paragraph', '<p>Hello</p>')

testRejection('html', 'json-valid', '{"name":"Alice"}')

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
