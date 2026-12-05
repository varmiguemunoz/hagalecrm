const REPORT_HOUR = 8
const MONDAY = 'Mon'

interface LocalParts {
  weekday: string
  hour: number
  date: string
}

export function localParts(now: Date, timeZone: string): LocalParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const part = (type: string) => parts.find((candidate) => candidate.type === type)?.value ?? ''

  return { weekday: part('weekday'), hour: Number(part('hour')), date: `${part('year')}-${part('month')}-${part('day')}` }
}

export function weeklyReportRunKey(now: Date, timeZone: string) {
  const { weekday, hour, date } = localParts(now, timeZone)
  return weekday === MONDAY && hour >= REPORT_HOUR ? `weekly-${date}` : null
}
