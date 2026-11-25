import { type PropsWithChildren } from 'react'

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip'
import { cn } from '@/lib/shadcn'
import {
  CvIcon,
  EmailIcon,
  GitHubIcon,
  LinkedInIcon,
  TelegramIcon
} from '../shared/icons'

function ContactLink({
  children,
  href,
  tooltip,
  className,
  rel = 'noreferrer'
}: PropsWithChildren<{
  href: string
  tooltip: string
  className?: string
  rel?: string
}>) {
  const linkStyle =
    'flex cursor-pointer items-center gap-2 rounded-sm text-lg transition-all ease-in-out hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-100'
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <a
            target='_blank'
            rel={rel}
            aria-label={tooltip}
            className={cn(linkStyle, className)}
            href={href}>
            {children}
          </a>
        </TooltipTrigger>
        <TooltipContent className='px-1 py-0.5'>
          <p className='text-xs'>{tooltip}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

export default function LinkButtons() {
  return (
    <nav className='flex flex-row items-end justify-center gap-8'>
      <ContactLink
        href='https://linkedin.com/in/spetr'
        tooltip='LinkedIn Profile'>
        <LinkedInIcon />
      </ContactLink>
      <ContactLink
        href='https://cv.spweb.dev'
        tooltip='Download CV PDF'
        rel='nofollow noreferrer'
        className='plausible-event-name--cv'>
        <CvIcon />
      </ContactLink>
      <ContactLink href='https://github.com/s-petr' tooltip='GitHub Profile'>
        <GitHubIcon />
      </ContactLink>
      <ContactLink href='https://telegram.me/petr_sergei' tooltip='Telegram'>
        <TelegramIcon />
      </ContactLink>
      <ContactLink
        href={atob('bWFpbHRvOnNlcmdlaS5wZXRyb3ZAc3B3ZWIuZGV2')}
        tooltip='Send Email'>
        <EmailIcon />
      </ContactLink>
    </nav>
  )
}
