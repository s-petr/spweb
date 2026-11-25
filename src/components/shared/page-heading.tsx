import { useEffect } from 'react'

import { cn } from '@/lib/shadcn'

export default function PageHeading({
  children,
  className
}: {
  children: string
  className?: string
}) {
  useEffect(() => {
    document.title = `${children} · Sergei Petrov`
  }, [children])

  return (
    <h1
      className={cn(
        'text-2xl leading-none font-semibold tracking-tight',
        className
      )}>
      {children}
    </h1>
  )
}
