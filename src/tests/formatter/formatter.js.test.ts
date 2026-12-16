import { testDetection, testRejection } from './helpers.ts'

testDetection('js', 'a function declaration', 'function add(a,b){return a+b}')

testRejection('js', 'php', '<?php echo "Hello";')

testDetection('js', 'a string containing HTML', 'const s="<div>hi</div>"')

testDetection(
  'js',
  'a dollar-prefixed DOM variable',
  'const $el=document.querySelector("p")'
)

testDetection(
  'js',
  'a JavaScript object with CSS property names',
  'const style = { color: "red", display: "block" }'
)
