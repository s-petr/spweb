import { testDetection, testRejection } from './helpers.ts'

testDetection(
  'yaml',
  'a list of records',
  '- id: 1\n  name: Alice\n- id: 2\n  name: Bob'
)

testRejection('yaml', 'js', 'const config = {\n  key: "value"\n}')

testDetection(
  'yaml',
  'keys that also parse as JavaScript labels',
  'name: Alice\nage: 30'
)

testDetection('yaml', 'a list that looks like subtraction', '- apple\n- pear')

testDetection(
  'yaml',
  'a nested list that JSON repair accepts',
  'users:\n  - id: 1\n    name: Alice'
)
