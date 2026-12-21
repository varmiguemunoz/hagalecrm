import type { Granularity, Period, SeriesPoint } from '@/modules/leads'

interface CalendarDay {
  year: number
  month: number
  day: number
}

const MAX_BUCKETS = 400

function wallClock(instant: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(instant)
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value)
  return {
    year: value('year'),
    month: value('month'),
    day: value('day'),
    hour: value('hour'),
    minute: value('minute'),
    second: value('second'),
  }
}

function offsetAt(instant: Date, timeZone: string) {
  const clock = wallClock(instant, timeZone)
  const asUtc = Date.UTC(clock.year, clock.month - 1, clock.day, clock.hour, clock.minute, clock.second)
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000
}

function zonedMidnight({ year, month, day }: CalendarDay, timeZone: string) {
  const asUtc = Date.UTC(year, month - 1, day)
  const firstGuess = asUtc - offsetAt(new Date(asUtc), timeZone)
  return new Date(asUtc - offsetAt(new Date(firstGuess), timeZone))
}

function calendarDayOf(instant: Date, timeZone: string): CalendarDay {
  const { year, month, day } = wallClock(instant, timeZone)
  return { year, month, day }
}

function shiftDays({ year, month, day }: CalendarDay, days: number): CalendarDay {
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() }
}

function bucketStart(day: CalendarDay, granularity: Granularity): CalendarDay {
  if (granularity === 'day') return day
  if (granularity === 'month') return { ...day, day: 1 }
  const weekday = new Date(Date.UTC(day.year, day.month - 1, day.day)).getUTCDay()
  return shiftDays(day, -((weekday + 6) % 7))
}

function nextBucket(day: CalendarDay, granularity: Granularity): CalendarDay {
  if (granularity === 'day') return shiftDays(day, 1)
  if (granularity === 'week') return shiftDays(day, 7)
  const date = new Date(Date.UTC(day.year, day.month, 1))
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: 1 }
}

function bucketsOf(period: Period, granularity: Granularity, timeZone: string) {
  const buckets: Date[] = []
  let day = bucketStart(calendarDayOf(period.from, timeZone), granularity)
  let start = zonedMidnight(day, timeZone)

  while (start < period.to && buckets.length < MAX_BUCKETS) {
    buckets.push(start)
    day = nextBucket(day, granularity)
    start = zonedMidnight(day, timeZone)
  }
  return buckets
}

function fillSeries(series: SeriesPoint[], period: Period, granularity: Granularity, timeZone: string): SeriesPoint[] {
  const byTime = new Map(series.map((point) => [point.bucket.getTime(), point]))
  return bucketsOf(period, granularity, timeZone).map(
    (bucket) => byTime.get(bucket.getTime()) ?? { bucket, received: 0, delivered: 0, won: 0 },
  )
}

export { zonedMidnight, bucketsOf, fillSeries }
