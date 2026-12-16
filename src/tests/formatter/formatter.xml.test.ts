import { testDetection, testRejection } from './helpers.ts'

testDetection(
  'xml',
  'a document with an XML declaration',
  '<?xml version="1.0"?><note>Hello</note>'
)

testRejection('xml', 'json-valid', '{"id":1}')

testDetection(
  'xml',
  'namespaced elements without an XML declaration',
  '<feed xmlns="urn:example"><item>1</item></feed>'
)

testDetection(
  'xml',
  'a self-closing root after a declaration',
  '<?xml version="1.0"?><root/>'
)

testDetection(
  'xml',
  'HTML inside CDATA',
  '<?xml version="1.0"?><body><![CDATA[<p>Text</p>]]></body>'
)
