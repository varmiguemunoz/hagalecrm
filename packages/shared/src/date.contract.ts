import { z } from 'zod'

export const isoDateSchema = z.iso.datetime()

export const calendarDateSchema = z.iso.date()
