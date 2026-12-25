import { MetaConversionEventRepository } from '@/modules/conversions/repositories/meta-conversion-event.repository'
import { MetaConversionsSettingsRepository } from '@/modules/conversions/repositories/meta-conversions-settings.repository'
import type {
  MetaConversionRecord,
  MetaConversionsConnection,
  MetaConversionsSettings,
} from '@/modules/conversions/types/meta-conversions.types'

export class InMemoryMetaConversionsSettings extends MetaConversionsSettingsRepository {
  private settings: MetaConversionsSettings[] = []

  constructor() {
    super(null as never)
  }

  override async findByCrm(crmId: string) {
    return this.settings.find((candidate) => candidate.crmId === crmId) ?? null
  }

  override async save(crmId: string, connection: MetaConversionsConnection) {
    const previous = await this.findByCrm(crmId)
    const saved = { lastSentAt: previous?.lastSentAt ?? null, ...connection, crmId, lastError: null, lastErrorAt: null }
    this.settings = [...this.settings.filter((candidate) => candidate.crmId !== crmId), saved]
    return saved
  }

  override async markSent(crmId: string, at: Date) {
    this.change(crmId, { lastSentAt: at, lastError: null, lastErrorAt: null })
  }

  override async markFailed(crmId: string, error: string, at: Date) {
    this.change(crmId, { lastError: error, lastErrorAt: at })
  }

  override async deleteAllOfCrm(crmId: string) {
    this.settings = this.settings.filter((candidate) => candidate.crmId !== crmId)
  }

  private change(crmId: string, changes: Partial<MetaConversionsSettings>) {
    this.settings = this.settings.map((stored) => (stored.crmId === crmId ? { ...stored, ...changes } : stored))
  }
}

export class InMemoryMetaConversionEvents extends MetaConversionEventRepository {
  records: MetaConversionRecord[] = []

  constructor() {
    super(null as never)
  }

  override async wasSent(crmId: string, leadId: string) {
    return this.records.some((record) => record.crmId === crmId && record.leadId === leadId && record.status === 'sent')
  }

  override async save(record: MetaConversionRecord) {
    this.records = [...this.records.filter((stored) => stored.leadId !== record.leadId), record]
  }

  override async deleteAllOfCrm(crmId: string) {
    this.records = this.records.filter((record) => record.crmId !== crmId)
  }
}
