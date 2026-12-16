import { testDetection, testRejection } from './helpers.ts'

testDetection('php', 'a PHP echo statement', '<?php echo "Hello";')

testRejection('php', 'json-valid', '{"id":1}')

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
