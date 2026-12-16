import { getRouteApi } from '@tanstack/react-router'
import { jsonrepair } from 'jsonrepair'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from 'react'
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter'
import css from 'react-syntax-highlighter/dist/esm/languages/hljs/css'
import html from 'react-syntax-highlighter/dist/esm/languages/hljs/htmlbars'
import js from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript'
import json from 'react-syntax-highlighter/dist/esm/languages/hljs/json'
import php from 'react-syntax-highlighter/dist/esm/languages/hljs/php'
import ts from 'react-syntax-highlighter/dist/esm/languages/hljs/typescript'
import xml from 'react-syntax-highlighter/dist/esm/languages/hljs/xml'
import yaml from 'react-syntax-highlighter/dist/esm/languages/hljs/yaml'
import theme from 'react-syntax-highlighter/dist/esm/styles/hljs/stackoverflow-light'

import InputTypeIndicator from '@/components/formatter/input-type-indicator'
import CopyButton from '@/components/shared/copy-button'
import PageHeading from '@/components/shared/page-heading'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { parseHtml } from '@/lib/html-parser'
import {
  getInputDataTypeLabel,
  type InputDataType
} from '@/lib/input-type-label'
import { parseJson } from '@/lib/json-parser'
import { parsePhp } from '@/lib/php-parser'
import { parseWithPrettier } from '@/lib/prettier'
import { cn } from '@/lib/shadcn'
import { parseUrl } from '@/lib/url-parser'
import { parseXml } from '@/lib/xml-parser'

SyntaxHighlighter.registerLanguage('json', json)
SyntaxHighlighter.registerLanguage('yaml', yaml)
SyntaxHighlighter.registerLanguage('js', js)
SyntaxHighlighter.registerLanguage('ts', ts)
SyntaxHighlighter.registerLanguage('php', php)
SyntaxHighlighter.registerLanguage('html', html)
SyntaxHighlighter.registerLanguage('xml', xml)
SyntaxHighlighter.registerLanguage('css', css)

const DEBOUNCE_TIME_MS = 300

function looksLikeStylesheet(input: string) {
  const start = input.trimStart().replace(/^(?:\/\*[\s\S]*?\*\/\s*)+/, '')
  if (
    /^@(media|supports|font-face|keyframes|layer|import|charset|container|scope|property|page)\b/i.test(
      start
    )
  )
    return true

  const rule = /^([^{};]+)\{\s*[\w-]+\s*:/.exec(start)
  if (!rule) return false
  const selector = rule[1].trim()
  if (
    !/^[.#:*\[]/.test(selector) &&
    !/^[a-z][\w-]*(?:$|[.#:\[>+~,])/.test(selector)
  )
    return false
  return selector
    .split(',')
    .every((part) => CSS.supports(`selector(${part.trim()})`))
}

const formatterApi = getRouteApi('/formatter')

export default function Formatter() {
  const { type: inputDataTypeOverride } = formatterApi.useSearch()

  const [status, setStatus] = useState<
    'ready' | 'formatting' | 'done' | 'failed'
  >('ready')
  const [showLoadingSpinner, setShowLoadingSpinner] = useState(false)
  const [showAiButton, setShowAiButton] = useState(false)
  const [showCopyButton, setShowCopyButton] = useState(false)
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [inputDataType, setInputDataType] = useState<InputDataType>(
    inputDataTypeOverride || 'unknown'
  )
  const [willCleanupString, setWillCleanupString] = useState(false)
  const [willConvertToJson, setWillConvertToJson] = useState(false)
  const formattingController = useRef<AbortController | null>(null)

  async function formatWithAi(input: string) {
    const signal = formattingController.current?.signal
    if (!signal || signal.aborted) return

    setStatus('formatting')
    setShowAiButton(false)
    setShowLoadingSpinner(true)

    try {
      const startTime = performance.now()
      const res = await fetch(import.meta.env.VITE_AI_FORMATTER_URL, {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: input,
        signal
      })

      if (!res.ok) {
        const errorData = await res.text()
        throw new Error(errorData)
      }

      const data = await res.text()
      if (signal.aborted) return

      if (!data || !data.length)
        throw new Error('Invalid or empty data in response.')

      const elapsedSeconds = (performance.now() - startTime) / 1000
      const charactersPerSecond = Math.round(input.length / elapsedSeconds)

      setStatus('done')
      setInputDataType('ai')
      setOutput(data)
      console.log(
        `Formatted ${input.length} characters in ${elapsedSeconds.toFixed(2)} seconds (${charactersPerSecond} characters per second)`
      )
    } catch (error) {
      if (signal.aborted) return
      if (error instanceof Error) {
        setOutput(`Error formatting with AI: ${error.message}`)
      } else {
        setOutput('Error formatting with AI.')
      }
      setStatus('failed')
    }
  }

  const handleSetInputDataType = (value: InputDataType) => {
    !inputDataTypeOverride && setInputDataType(value)
  }

  const handleInput = useCallback(
    async (newInput: string, signal: AbortSignal) => {
      const handleParseJson = (
        input: string,
        inputDataTypeSetting: InputDataType = 'json-valid'
      ): [InputDataType, string] => {
        const output = parseJson(input, willCleanupString)
        return [inputDataTypeSetting, output]
      }

      const formattingSequence: {
        run: () => [InputDataType, string] | Promise<[InputDataType, string]>
        filters: InputDataType[]
      }[] = [
        {
          run: () => handleParseJson(newInput),
          filters: ['json-valid', 'json-broken']
        },
        {
          run: async () => {
            const output = await parsePhp(newInput, willCleanupString)
            return ['php', output]
          },
          filters: ['php']
        },
        {
          run: async () => {
            const output = await parseHtml(newInput, willCleanupString)
            return ['html', output]
          },
          filters: ['html']
        },
        {
          run: async () => {
            const output = await parseXml(
              newInput,
              willCleanupString,
              willConvertToJson
            )
            return ['xml', output]
          },
          filters: ['xml']
        },
        {
          run: async () => {
            const output = await parseWithPrettier(newInput, 'babel')
            return ['js', output]
          },
          filters: ['js']
        },
        {
          run: async () => {
            const output = await parseWithPrettier(newInput, 'typescript')
            return ['ts', output]
          },
          filters: ['ts']
        },
        {
          run: () => {
            const output = parseUrl(
              newInput,
              willCleanupString,
              willConvertToJson
            )
            return ['url', output]
          },
          filters: ['url']
        },
        {
          run: () => handleParseJson(jsonrepair(newInput), 'json-broken'),
          filters: ['json-broken']
        },
        {
          run: async () => {
            const output = await parseWithPrettier(newInput, 'css')
            return ['css', output]
          },
          filters: ['css']
        },
        {
          run: async () => {
            const output = await parseWithPrettier(newInput, 'yaml')
            return ['yaml', output]
          },
          filters: ['yaml']
        },
        {
          run: () => ['ai', ''],
          filters: ['ai']
        }
      ]

      if (!inputDataTypeOverride && looksLikeStylesheet(newInput)) {
        const cssIndex = formattingSequence.findIndex((action) =>
          action.filters.includes('css')
        )
        const [cssAction] = formattingSequence.splice(cssIndex, 1)
        formattingSequence.unshift(cssAction)
      }

      for (const action of formattingSequence) {
        if (signal.aborted) return
        try {
          if (
            !inputDataTypeOverride ||
            !action.filters.length ||
            (inputDataTypeOverride &&
              action.filters.includes(inputDataTypeOverride))
          ) {
            const [dataType, output] = await action.run()
            if (!signal.aborted) {
              setOutput(output)
              handleSetInputDataType(dataType)
              setStatus(action.filters.includes('ai') ? 'ready' : 'done')
            }
            return
          } else {
            continue
          }
        } catch {
          continue
        }
      }
      if (!signal.aborted) {
        setOutput('')
        setStatus('failed')
      }
    },
    [willCleanupString, willConvertToJson, inputDataTypeOverride]
  )

  useLayoutEffect(() => {
    const controller = new AbortController()
    formattingController.current = controller
    setOutput('')
    setInputDataType(inputDataTypeOverride || 'unknown')
    setShowAiButton(false)
    setShowCopyButton(false)
    setShowLoadingSpinner(false)

    const hasInput = !!input.trim()
    setStatus(hasInput ? 'formatting' : 'ready')
    const timer = hasInput
      ? setTimeout(
          () => handleInput(input, controller.signal),
          DEBOUNCE_TIME_MS
        )
      : undefined

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [input, inputDataTypeOverride, handleInput])

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = []
    const shouldShowAiButton =
      !!input.trim().length &&
      (status === 'failed' || (status === 'ready' && inputDataType === 'ai'))

    if (!shouldShowAiButton) {
      timers.push(setTimeout(() => setShowAiButton(false), DEBOUNCE_TIME_MS))
    } else {
      setShowAiButton(true)
    }

    if (status === 'formatting') {
      timers.push(
        setTimeout(() => setShowLoadingSpinner(true), DEBOUNCE_TIME_MS)
      )
    } else {
      setShowLoadingSpinner(false)
    }

    if (status !== 'done') {
      timers.push(setTimeout(() => setShowCopyButton(false), DEBOUNCE_TIME_MS))
    } else {
      setShowCopyButton(true)
    }

    return () => timers.forEach(clearTimeout)
  }, [status, input, inputDataType])

  function getMarkupHighlighter() {
    if (
      (willConvertToJson && ['xml', 'url'].includes(inputDataType)) ||
      inputDataType.includes('json')
    )
      return 'json'
    if (['unknown', 'ai'].includes(inputDataType)) return undefined
    return inputDataType
  }

  return (
    <Card className='size-full space-y-0 border-none bg-linear-to-b from-muted/75 to-card p-2'>
      <CardHeader className='flex h-fit justify-between gap-x-4 p-2 md:flex-row md:items-center'>
        <div className='flex flex-col gap-y-1'>
          <PageHeading>Universal Code Formatter</PageHeading>
          <CardDescription className='text-sm'>
            Automatically detect and format JS, TS, PHP, HTML, CSS, JSON, XML,
            YAML and URLs.
          </CardDescription>
        </div>

        <div className='flex items-center gap-x-8'>
          <div className='flex flex-col items-start md:items-end'>
            <div className='flex flex-row-reverse items-center gap-x-1 md:flex-row'>
              <Label
                className={cn(
                  'text-right text-xs',
                  ['failed', 'formatting'].includes(status) ||
                    inputDataType === 'ai'
                    ? 'cursor-auto text-muted-foreground select-none'
                    : 'cursor-pointer'
                )}
                htmlFor='cleanup-string'>
                Clean up URL-encoded text
              </Label>
              <Switch
                id='cleanup-string'
                aria-label='cleanup-string'
                className='scale-75 disabled:cursor-auto'
                checked={willCleanupString}
                disabled={
                  ['failed', 'formatting'].includes(status) ||
                  inputDataType === 'ai'
                }
                onCheckedChange={() =>
                  setWillCleanupString((current) => !current)
                }
              />
            </div>
            <div className='flex flex-row-reverse items-center gap-x-1 md:flex-row'>
              <Label
                className={cn(
                  'text-right text-xs',
                  ['failed', 'formatting'].includes(status) ||
                    inputDataType === 'ai'
                    ? 'cursor-auto text-muted-foreground select-none'
                    : 'cursor-pointer'
                )}
                htmlFor='convert-to-json'>
                Convert XML and URLs to JSON
              </Label>
              <Switch
                id='convert-to-json'
                aria-label='convert-to-json'
                className='scale-75 disabled:cursor-auto'
                checked={willConvertToJson}
                disabled={
                  ['failed', 'formatting'].includes(status) ||
                  inputDataType === 'ai'
                }
                onCheckedChange={() =>
                  setWillConvertToJson((current) => !current)
                }
              />
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className='grid h-dvh grid-cols-1 gap-4 px-2 py-0 md:h-[85%] md:grid-cols-2'>
        <div className='relative'>
          <InputTypeIndicator
            className='absolute top-4 right-6 size-6 rounded-md bg-background saturate-50'
            inputDataType={inputDataType}
            inputIsEmpty={!!input.length}
            inputDataTypeOverride={inputDataTypeOverride}
          />
          <Textarea
            value={input}
            aria-label='Code Input'
            autoComplete='off'
            autoCorrect='off'
            autoCapitalize='off'
            spellCheck='false'
            className={cn(
              'h-full resize-none font-mono text-xs',
              status === 'done' &&
                inputDataType === 'json-valid' &&
                'focus-visible:ring-green-700/50',
              status === 'done' &&
                inputDataType === 'json-broken' &&
                'focus-visible:ring-destructive/50'
            )}
            onChange={(e) => setInput(e.target.value)}
          />
        </div>

        <div className='relative'>
          {showCopyButton && (
            <CopyButton
              output={output}
              className='absolute top-4 right-4 z-20'
            />
          )}

          {showAiButton && (
            <div className='absolute top-1/2 z-20 flex w-full -translate-y-1/2 flex-col items-center gap-2'>
              <p className='w-1/2 text-center text-xs text-muted-foreground select-none'>
                {inputDataTypeOverride &&
                  inputDataTypeOverride !== 'ai' &&
                  `Could not parse the data as ${getInputDataTypeLabel(inputDataTypeOverride, 'data')}. `}
                Attempt to format text using an AI model. Can take some time to
                complete. Do not send sensitive data. Check and verify the
                output.
              </p>
              <Button
                className='h-8 w-28 cursor-pointer text-xs disabled:cursor-default'
                size='sm'
                onClick={() => formatWithAi(input)}>
                Send to AI
              </Button>
            </div>
          )}

          {showLoadingSpinner && (
            <div className='absolute top-1/2 left-1/2 z-20 flex h-8 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-1 rounded-md bg-card p-2'>
              <Spinner className='text-muted-foreground' />
              <p className='text-center text-xs text-muted-foreground select-none'>
                Formatting...
              </p>
            </div>
          )}

          <SyntaxHighlighter
            className='absolute size-full overflow-y-auto rounded-md border bg-background text-xs break-all whitespace-pre-wrap'
            language={getMarkupHighlighter()}
            wrapLongLines={true}
            style={theme}>
            {output || ''}
          </SyntaxHighlighter>
        </div>
      </CardContent>

      <CardFooter className='flex justify-between'></CardFooter>
    </Card>
  )
}
