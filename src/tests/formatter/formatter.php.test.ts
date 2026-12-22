import { formatPhp } from '../../lib/format/format-php.ts'
import { testDetection, testRejection } from './helpers.ts'
import assert from 'node:assert/strict'
import test from 'node:test'

testDetection('php', 'a PHP echo statement', '<?php echo "Hello";')

testRejection('php', 'json-valid', '{"id":1}')

test('php rejects plain text and HTML without PHP tags or variables', async () => {
  await assert.rejects(formatPhp('plain text'), /Not valid PHP/)
  await assert.rejects(formatPhp('<p>Hello</p>'), /Not valid PHP/)
})

testDetection(
  'php',
  'an echo statement containing HTML',
  '<?php echo "<p>Hello</p>"; ?>'
)

testDetection(
  'php',
  'a PHP template embedded in HTML',
  '<p><?= $user->name ?></p>'
)

testDetection('php', 'a short echo tag without variables', '<?= 42 ?>')
