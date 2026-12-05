import { z } from 'zod'

export const isoDateSchema = z.iso.datetime()

export const calendarDateSchema = z.iso.date()

export type IsoDate = z.infer<typeof isoDateSchema>
export type CalendarDate = z.infer<typeof calendarDateSchema>
