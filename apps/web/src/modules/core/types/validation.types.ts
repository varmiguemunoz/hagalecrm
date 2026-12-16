import type { z } from 'zod'

export type Issue = z.core.$ZodRawIssue

export type CustomReason =
  'wholeNumber' | 'amount' | 'estimatedRangeOrder' | 'phoneOrEmail' | 'invalidEmail' | 'duplicateEmails' | 'internationalPhone'
