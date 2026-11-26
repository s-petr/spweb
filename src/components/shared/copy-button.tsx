import { useEffect, useState } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip'
import { cn } from '@/lib/shadcn'

function ClipBoardReady({ className }: { className: string }) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      fill='none'
      viewBox='0 0 24 24'
      strokeWidth={1.5}
      stroke='currentColor'
      className={cn('size-6', className)}>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        d='M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z'
      />
    </svg>
  )
}

function ClipboardCopied({ className }: { className: string }) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      fill='none'
      viewBox='0 0 24 24'
      strokeWidth={1.5}
      stroke='currentColor'
      className={cn('size-6', className)}>
      <path
        strokeLinecap='round'
        strokeLinejoin='round'
        d='M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0 1 18 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3 1.5 1.5 3-3.75'
      />
    </svg>
  )
}

export default function CopyButton({
  output,
  html,
  className = ''
}: {
  output: string | (() => string)
  html?: string | (() => string)
  className?: string
}) {
  const [status, setStatus] = useState<
    'ready' | 'copying' | 'copied' | 'failed'
  >('ready')
  const unavailable = status === 'copying' || status === 'copied'

  useEffect(() => {
    if (status !== 'copied') return
    const timer = setTimeout(() => setStatus('ready'), 2000)
    return () => clearTimeout(timer)
  }, [status])

  const handleCopy = async () => {
    if (unavailable) return
    setStatus('copying')
    try {
      const text = typeof output === 'function' ? output() : output
      if (html === undefined) {
        await navigator.clipboard.writeText(text)
      } else {
        const markup = typeof html === 'function' ? html() : html
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'text/html': new Blob([markup], { type: 'text/html' })
          })
        ])
      }
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className={className}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type='button'
              aria-label='Copy to clipboard'
              aria-disabled={unavailable}
              className='cursor-pointer rounded-md bg-background p-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 aria-disabled:cursor-default'
              onClick={handleCopy}>
              {status === 'copied' ? (
                <ClipboardCopied className='size-5' />
              ) : (
                <ClipBoardReady className='size-5' />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent className='px-1 py-0.5'>
            <p className='text-xs'>Copy to Clipboard</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <span
        role='status'
        className={
          status === 'failed'
            ? 'absolute top-full right-0 rounded bg-background px-1 text-xs whitespace-nowrap'
            : 'sr-only'
        }>
        {status === 'copied' && 'Copied to clipboard.'}
        {status === 'failed' && 'Copy failed. Try again.'}
      </span>
    </div>
  )
}
