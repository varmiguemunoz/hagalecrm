import { Inject, Injectable } from '@nestjs/common'
import { CLOCK, type Clock } from '@/core/time/clock'
import { MetaConversionsClient } from '@/modules/conversions/clients/meta-conversions.client'
import { buildMetaPayload, hasMetaIdentifier, isTooOldForMeta } from '@/modules/conversions/helpers/meta-event.helper'
import { decryptSecret, SECRETS_KEY } from '@/modules/conversions/helpers/secret-cipher.helper'
import { MetaConversionEventRepository } from '@/modules/conversions/repositories/meta-conversion-event.repository'
import { MetaConversionsSettingsRepository } from '@/modules/conversions/repositories/meta-conversions-settings.repository'
import type { MetaConversionsSettings, MetaSendResult } from '@/modules/conversions/types/meta-conversions.types'
import { type Lead, LeadRepository, type WonLead } from '@/modules/leads'

const UNREADABLE_TOKEN = 'The stored access token cannot be read, save it again'
const MISSING_SECRETS_KEY = 'SECRETS_KEY is not set on the server'

@Injectable()
class MetaConversionSenderService {
  constructor(
    private readonly records: MetaConversionEventRepository,
    private readonly settings: MetaConversionsSettingsRepository,
    private readonly leads: LeadRepository,
    private readonly client: MetaConversionsClient,
    @Inject(SECRETS_KEY) private readonly secretsKey: string | null,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async send({ crmId, leadId, wonAt }: WonLead) {
    if (await this.records.wasSent(crmId, leadId)) return
    const lead = await this.leads.findById(crmId, leadId)
    if (!lead) return

    const settings = await this.settings.findByCrm(crmId)
    const wonDate = new Date(wonAt)
    const canSend = hasMetaIdentifier(lead) && !isTooOldForMeta(wonDate, this.clock())
    if (!settings || !canSend) return this.record(lead, 'skipped', null)
    if (!this.secretsKey) return this.fail(lead, MISSING_SECRETS_KEY)

    await this.deliver(lead, wonDate, settings, this.secretsKey)
  }

  private async deliver(lead: Lead, wonAt: Date, settings: MetaConversionsSettings, secretsKey: string) {
    const accessToken = readToken(settings, secretsKey)
    if (!accessToken) return this.fail(lead, UNREADABLE_TOKEN)

    const result = await this.attempt(lead, wonAt, settings, accessToken)
    if (!result.ok) return this.fail(lead, result.error)

    await this.record(lead, 'sent', null)
    await this.settings.markSent(lead.crmId, this.clock())
  }

  private async attempt(lead: Lead, wonAt: Date, settings: MetaConversionsSettings, accessToken: string): Promise<MetaSendResult> {
    const payload = buildMetaPayload(lead, wonAt, settings.testEventCode)
    try {
      return await this.client.send(settings.pixelId, accessToken, payload)
    } catch (error) {
      await this.fail(lead, error instanceof Error ? error.message : String(error))
      throw error
    }
  }

  private async fail(lead: Lead, error: string) {
    await this.record(lead, 'failed', error)
    await this.settings.markFailed(lead.crmId, error, this.clock())
  }

  private async record(lead: Lead, status: 'sent' | 'skipped' | 'failed', error: string | null) {
    await this.records.save({ crmId: lead.crmId, leadId: lead.id, status, error, at: this.clock() })
  }
}

function readToken({ encryptedToken }: MetaConversionsSettings, secretsKey: string) {
  try {
    return decryptSecret(encryptedToken, secretsKey)
  } catch {
    return null
  }
}

export { MetaConversionSenderService }
