import { type ApiErrorCode, type ApiErrorReason, apiErrorSchema } from '@hagalecrm/shared'
import { isAxiosError } from 'axios'

export function readApiErrorCode(error: unknown): ApiErrorCode | null {
  if (!isAxiosError(error)) return null
  const parsed = apiErrorSchema.safeParse(error.response?.data)
  return parsed.success ? parsed.data.code : null
}

export function readApiErrorReason(error: unknown): ApiErrorReason | null {
  if (!isAxiosError(error)) return null
  const parsed = apiErrorSchema.safeParse(error.response?.data)
  return parsed.success ? (parsed.data.reason ?? null) : null
}

export function readHttpStatus(error: unknown) {
  return isAxiosError(error) ? (error.response?.status ?? null) : null
}

export function readExistingLeadId(error: unknown): string | null {
  if (!isAxiosError(error)) return null
  const parsed = apiErrorSchema.safeParse(error.response?.data)
  return parsed.success ? (parsed.data.existingLeadId ?? null) : null
}
