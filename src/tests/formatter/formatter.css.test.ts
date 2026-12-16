import { testDetection, testRejection } from './helpers.ts'

testDetection('css', 'a class rule', '.box { color: red; }')

testRejection('css', 'js', 'function add(a,b){return a+b}')

testDetection(
  'css',
  'an attribute selector containing an equals sign',
  '[data-state="open"] { display: block; }'
)

testDetection(
  'css',
  'a custom property after a JavaScript-style block comment',
  '/* fallback */ :root { --theme: dark; }'
)

testDetection(
  'css',
  'a selector list with colons resembling YAML keys',
  'a:hover, a:focus { color: blue }'
)
