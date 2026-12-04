import { z } from 'zod'

export const isoDateSchema = z.iso.datetime()

export type IsoDate = z.infer<typeof isoDateSchema>
