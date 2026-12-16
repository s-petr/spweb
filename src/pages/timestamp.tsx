import { useEffect, useState } from 'react'

import PageHeading from '@/components/shared/page-heading'
import InputsPair from '@/components/timestamp/inputs-pair'
import TimestampDiff from '@/components/timestamp/timestamp-diff'
import TimezoneDisplay from '@/components/timestamp/timezone-display'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader
} from '@/components/ui/card'
import { formatDateTime } from '@/lib/datetime'

export default function TimestampTool() {
  const [inputStart, setInputStart] = useState('')
  const [dateTimeStart, setDateTimeStart] = useState<Date | null>(null)
  const [inputEnd, setInputEnd] = useState('')
  const [dateTimeEnd, setDateTimeEnd] = useState<Date | null>(null)
  const [currentDateTime, setCurrentDateTime] = useState(new Date())
  const [timezone, setTimezone] = useState(
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'Europe/London'
  )

  const bothInputsEmpty = !inputStart.length && !inputEnd.length

  const getTimestamp = (
    dateTime: Date | null,
    hasInput: boolean
  ): number | null => {
    if (bothInputsEmpty) return null
    if (dateTime) return dateTime.getTime()
    if (hasInput) return null
    return currentDateTime.getTime()
  }

  const timestampStart = getTimestamp(dateTimeStart, !!inputStart.length)
  const timestampEnd = getTimestamp(dateTimeEnd, !!inputEnd.length)

  useEffect(() => {
    const ticker = setInterval(() => setCurrentDateTime(new Date()), 1000)
    return () => clearInterval(ticker)
  }, [])

  const handleInput = (field: 'start' | 'end', input: string) => {
    if (field === 'start') {
      setInputStart(input)
      setDateTimeStart(formatDateTime(input, timezone))
    } else {
      setInputEnd(input)
      setDateTimeEnd(formatDateTime(input, timezone))
    }
  }

  const handleGetValue = <T,>(
    type: 'start' | 'end',
    dateTransformFn: (date: Date) => T,
    fallbackValue: T
  ) =>
    type === 'start'
      ? inputStart === ''
        ? dateTransformFn(currentDateTime)
        : dateTimeStart
          ? dateTransformFn(dateTimeStart)
          : fallbackValue
      : inputEnd === ''
        ? dateTransformFn(currentDateTime)
        : dateTimeEnd
          ? dateTransformFn(dateTimeEnd)
          : fallbackValue

  return (
    <Card className='border-none bg-linear-to-b from-muted/75 to-card px-4'>
      <CardHeader className='mx-auto flex max-w-200 flex-col justify-between gap-y-1 px-0'>
        <PageHeading>Timestamp Tool</PageHeading>
        <CardDescription className='text-sm'>
          Convert and compare dates, timezones and Unix timestamps.
        </CardDescription>
      </CardHeader>

      <CardContent className='mx-auto flex max-w-200 flex-col gap-y-4 px-0'>
        <div className='hidden justify-between md:flex'>
          <h2 className='text-base text-card-foreground uppercase'>Start</h2>
          <h2 className='text-base text-card-foreground uppercase'>End</h2>
        </div>

        <InputsPair
          className='bg-background'
          valueStart={inputStart}
          valueEnd={inputEnd}
          errorStart={!!inputStart && !dateTimeStart}
          errorEnd={!!inputEnd && !dateTimeEnd}
          placeholder='Now'
          onChangeStart={handleInput.bind(null, 'start')}
          onChangeEnd={handleInput.bind(null, 'end')}
        />

        <InputsPair
          label='Unix Timestamp'
          valueStart={handleGetValue(
            'start',
            (startDate) => String(startDate.getTime()),
            ''
          )}
          valueEnd={handleGetValue(
            'end',
            (endDate) => String(endDate.getTime()),
            ''
          )}
        />

        <TimezoneDisplay
          dateTimeStart={handleGetValue(
            'start',
            (startDate) => startDate,
            null
          )}
          dateTimeEnd={handleGetValue('end', (endDate) => endDate, null)}
          defaultTimezone={timezone}
          label='Current Timezone'
          onTimezoneChange={(timezoneData) => setTimezone(timezoneData.name)}
        />

        <TimezoneDisplay
          dateTimeStart={handleGetValue(
            'start',
            (startDate) => startDate,
            null
          )}
          dateTimeEnd={handleGetValue('end', (endDate) => endDate, null)}
          label='Reference Timezone'
          defaultTimezone='Europe/London'
        />

        <TimestampDiff
          timestampStart={timestampStart}
          timestampEnd={timestampEnd}
        />
      </CardContent>
    </Card>
  )
}
