import { Fragment, useRef, useState } from 'react'

import CopyButton from '@/components/shared/copy-button'
import PageHeading from '@/components/shared/page-heading'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getCities } from '@/lib/cities'

export default function BulkLinks() {
  const previewRef = useRef<HTMLDivElement>(null)
  const [input, setInput] = useState(() => getCities(10))
  const [inputSeparator, setInputSeparator] = useState(',')
  const [outputSeparator, setOutputSeparator] = useState('\\n')
  const [labelTemplate, setLabelTemplate] = useState('Location #%i% - %v%')
  const [urlTemplate, setUrlTemplate] = useState(
    'https://www.google.com/search?q=%v%'
  )

  const applyTemplate = (templateText: string, value: string, index: number) =>
    templateText.replace(/%[vi]%/g, (token) =>
      token === '%v%' ? value : String(index + 1)
    )

  const splitInput = (input: string) => {
    try {
      return input
        .split(
          /^\/.*\/$/.test(inputSeparator)
            ? new RegExp(inputSeparator.slice(1, -1))
            : inputSeparator.replace(/\\n/g, '\n')
        )
        .map((item) => item.trim().replace(/\\n/, ''))
    } catch {
      return []
    }
  }

  const getClipboardHtml = () => {
    const preview = previewRef.current
    if (!preview) return ''
    const copy = preview.cloneNode(true) as HTMLDivElement
    for (const link of copy.querySelectorAll<HTMLAnchorElement>('a[href]')) {
      link.setAttribute('href', link.href)
    }
    return copy.innerHTML
  }

  const fieldsAreValid = Boolean(
    input.length &&
      !['', '/', '//'].includes(inputSeparator) &&
      urlTemplate.length &&
      labelTemplate.length
  )
  const linksData = (fieldsAreValid ? splitInput(input) : []).map(
    (value, index) => ({
      label: applyTemplate(labelTemplate, value, index),
      href: applyTemplate(urlTemplate, value, index)
    })
  )
  const textSeparator = outputSeparator.replace(/\\n/g, '\n')
  const htmlSeparator = textSeparator.split('\n').map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <br />}
      {part}
    </Fragment>
  ))

  return (
    <Card className='border-none bg-linear-to-b from-muted/75 to-card px-4'>
      <CardHeader className='mx-auto flex max-w-200 flex-col justify-between gap-y-1 px-0'>
        <PageHeading>Bulk Link Builder</PageHeading>
        <CardDescription className='text-justify text-sm'>
          Split a block of text into a list using a separator string or regular
          expression. Output a list of hyperlinks by following a template. The
          placeholder for the index of each item (starts with 1) is{' '}
          <span className='font-medium text-card-foreground'>%i%</span> and the
          placeholder for the value is{' '}
          <span className='font-medium text-card-foreground'>%v%</span>.
        </CardDescription>
      </CardHeader>

      <CardContent className='mx-auto flex max-w-200 flex-col gap-y-8 px-0'>
        <div className='space-y-1'>
          <Label htmlFor='input'>Data List</Label>
          <Textarea
            id='input'
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>

        <div className='flex w-full flex-col justify-between gap-4 md:flex-row'>
          <div className='w-full space-y-1'>
            <Label htmlFor='input-separator'>Split Input By</Label>
            <Input
              type='text'
              id='input-separator'
              value={inputSeparator}
              onChange={(e) => setInputSeparator(e.target.value)}
            />
          </div>

          <div className='w-full space-y-1'>
            <Label htmlFor='output-separator'>Join Output With</Label>
            <Input
              type='text'
              id='output-separator'
              value={outputSeparator}
              onChange={(e) => setOutputSeparator(e.target.value)}
            />
          </div>
        </div>

        <div className='flex w-full flex-col justify-between gap-4 md:flex-row'>
          <div className='w-full space-y-1'>
            <Label htmlFor='url-template'>Link Template</Label>
            <Input
              type='text'
              id='url-template'
              value={urlTemplate}
              onChange={(e) => setUrlTemplate(e.target.value)}
            />
          </div>

          <div className='w-full space-y-1'>
            <Label htmlFor='label-template'>Label Template</Label>
            <Input
              type='text'
              id='label-template'
              value={labelTemplate}
              onChange={(e) => setLabelTemplate(e.target.value)}
            />
          </div>
        </div>

        <div className='relative'>
          {linksData.length > 0 && (
            <CopyButton
              output={() =>
                linksData.map((link) => link.label).join(textSeparator)
              }
              html={getClipboardHtml}
              className='absolute top-4 right-6'
            />
          )}
          <div
            ref={previewRef}
            className='max-h-96 min-h-32 overflow-y-auto rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-background focus-visible:outline-hidden'>
            {linksData.map(({ href, label }, index) => (
              <Fragment key={index}>
                {index > 0 && htmlSeparator}
                <a
                  target='_blank'
                  rel='noreferrer'
                  className='hover:underline'
                  href={href}>
                  {label}
                </a>
              </Fragment>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
