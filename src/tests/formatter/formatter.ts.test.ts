import { testDetection, testRejection } from './helpers.ts'

testDetection('ts', 'a typed variable', 'const count: number = 42')

testRejection('ts', 'php', '<?php echo "Hello";')

testDetection(
  'ts',
  'a generic type that looks like an HTML tag',
  'const items: Array<string> = []'
)

testDetection(
  'ts',
  'an interface with a CSS-like declaration',
  'interface Theme { color: string }'
)

testDetection(
  'ts',
  'a type assertion in a JavaScript expression',
  'const name = user.name as string'
)
