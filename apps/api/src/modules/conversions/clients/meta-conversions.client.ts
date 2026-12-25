import { Injectable } from '@nestjs/common'
import type { MetaPayload, MetaSendResult } from '@/modules/conversions/types/meta-conversions.types'

const GRAPH_URL = 'https://graph.facebook.com/v26.0'
const TIMEOUT_MS = 10_000
const MAX_ERROR_LENGTH = 300
const RETRYABLE_STATUSES = new Set([408, 429])

interface MetaErrorBody {
  error?: { message?: string; error_user_msg?: string; is_transient?: boolean }
}

@Injectable()
class MetaConversionsClient {
  async send(pixelId: string, accessToken: string, payload: MetaPayload): Promise<MetaSendResult> {
    const response = await this.post(pixelId, accessToken, payload)
    if (response.ok) return { ok: true }
    const body = (await response.json().catch(() => null)) as MetaErrorBody | null
    const error = refusalOf(response.status, body, accessToken)
    if (isRetryable(response.status, body)) throw new Error(error)

    return { ok: false, error }
  }

  private async post(pixelId: string, accessToken: string, payload: MetaPayload) {
    try {
      return await fetch(`${GRAPH_URL}/${pixelId}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, access_token: accessToken }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    } catch {
      throw new Error('Meta could not be reached')
    }
  }
}

function refusalOf(status: number, body: MetaErrorBody | null, accessToken: string) {
  const reason = body?.error?.error_user_msg ?? body?.error?.message ?? 'no reason given'
  return `Meta answered ${status}: ${reason.replaceAll(accessToken, '[token]')}`.slice(0, MAX_ERROR_LENGTH)
}

function isRetryable(status: number, body: MetaErrorBody | null) {
  return status >= 500 || RETRYABLE_STATUSES.has(status) || body?.error?.is_transient === true
}

export { MetaConversionsClient }
