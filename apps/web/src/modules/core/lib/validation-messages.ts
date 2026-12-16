import { z } from 'zod'
import { en, es } from 'zod/locales'
import type { Locale } from '@/modules/core/types/i18n.types'
import type { Issue, CustomReason } from '@/modules/core/types/validation.types'

const validationMessages = {
  es: {
    required: 'Este campo es obligatorio.',
    tooShort: 'Escribe al menos {min} caracteres.',
    tooLong: 'Usa máximo {max} caracteres.',
    invalidEmail: 'Escribe un correo válido, por ejemplo ana@empresa.com.',
    wholeNumber: 'Escribe un número entero, sin puntos ni comas.',
    amount: 'Escribe un monto, por ejemplo 1500 o 1500.50.',
    estimatedRangeOrder: 'El máximo no puede ser menor que el mínimo.',
    phoneOrEmail: 'Escribe un teléfono o un correo para poder contactarlo.',
    duplicateEmails: 'Hay correos repetidos. Deja cada persona una sola vez.',
    internationalPhone: 'Escribe el número con + y el código del país, por ejemplo +57 300 123 4567.',
    tooSmallNumber: 'Usa un número desde {min}.',
    tooBigNumber: 'Usa un número hasta {max}.',
  },
  en: {
    required: 'This field is required.',
    tooShort: 'Use at least {min} characters.',
    tooLong: 'Use at most {max} characters.',
    invalidEmail: 'Enter a valid email, for example ana@company.com.',
    wholeNumber: 'Enter a whole number, without dots or commas.',
    amount: 'Enter an amount, for example 1500 or 1500.50.',
    estimatedRangeOrder: 'The maximum cannot be lower than the minimum.',
    phoneOrEmail: 'Add a phone or an email so you can reach them.',
    duplicateEmails: 'Some emails are repeated. List each person once.',
    internationalPhone: 'Write the number with + and the country code, for example +1 713 555 0100.',
    tooSmallNumber: 'Use a number from {min}.',
    tooBigNumber: 'Use a number up to {max}.',
  },
} satisfies Record<Locale, Record<string, string>>
const CUSTOM_REASONS: CustomReason[] = [
  'wholeNumber',
  'amount',
  'estimatedRangeOrder',
  'phoneOrEmail',
  'invalidEmail',
  'duplicateEmails',
  'internationalPhone',
]

function customMessage(reason: unknown, locale: Locale) {
  const knownReason = CUSTOM_REASONS.find((candidate) => candidate === reason)
  return knownReason ? validationMessages[locale][knownReason] : undefined
}

function friendlyMessage(issue: Issue, locale: Locale) {
  const messages = validationMessages[locale]
  const isText = 'origin' in issue && issue.origin === 'string'

  const isBlank = issue.input === undefined || issue.input === null || issue.input === ''
  if (isBlank) return messages.required
  if (issue.code === 'too_small' && isText && Number(issue.minimum) <= 1) return messages.required
  if (issue.code === 'too_small' && isText) return messages.tooShort.replace('{min}', String(issue.minimum))
  if (issue.code === 'too_big' && isText) return messages.tooLong.replace('{max}', String(issue.maximum))
  if (issue.code === 'invalid_format' && issue.format === 'email') return messages.invalidEmail
  if (issue.code === 'too_small' && issue.origin === 'number') return messages.tooSmallNumber.replace('{min}', String(issue.minimum))
  if (issue.code === 'too_big' && issue.origin === 'number') return messages.tooBigNumber.replace('{max}', String(issue.maximum))
  if (issue.code === 'custom') return customMessage(issue.params?.reason, locale)
  return undefined
}

export function applyValidationLocale(locale: Locale) {
  const localeConfig = locale === 'es' ? es() : en()
  z.config({ ...localeConfig, customError: (issue) => friendlyMessage(issue, locale) })
}
