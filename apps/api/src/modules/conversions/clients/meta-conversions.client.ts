import { Injectable } from '@nestjs/common'
import type { MetaPayload, MetaSendResult } from '@/modules/conversions/types/meta-conversions.types'

const GRAPH_URL = 'https://graph.facebook.com/v26.0'
const TIMEOUT_MS = 10_000
const MAX_ERROR_LENGTH = 300

@Injectable()
class MetaConversionsClient {
  async send(pixelId: string, accessToken: string, payload: MetaPayload): Promise<MetaSendResult> {
    const response = await this.post(pixelId, accessToken, payload)
    if (response.ok) return { ok: true }
    if (response.status >= 500) throw new Error(`Meta answered ${response.status}`)

    const reason = await reasonOf(response)
    const error = `Meta answered ${response.status}: ${reason.replaceAll(accessToken, '[token]')}`
    return { ok: false, error: error.slice(0, MAX_ERROR_LENGTH) }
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

async function reasonOf(response: Response) {
  const body = (await response.json().catch(() => null)) as { error?: { message?: string; error_user_msg?: string } } | null
  return body?.error?.error_user_msg ?? body?.error?.message ?? 'no reason given'
}

export { MetaConversionsClient }
