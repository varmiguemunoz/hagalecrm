import { SYSTEM_ACTOR } from '@/modules/activities/domain/activity'
import { type IntakeEventRepository, payloadSnapshot } from '@/modules/intake/domain/intake-event'
import type { IntakeKeys } from '@/modules/intake/domain/intake-keys'
import type { IntegrationRepository, WebhookIntegration } from '@/modules/intake/domain/integration'
import { chooseOwner } from '@/modules/intake/domain/lead-owner'
import { type PayloadExtras, readLeadPayload } from '@/modules/intake/domain/lead-payload'
import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { LeadFields } from '@/modules/leads/domain/lead'
import { DomainError } from '@/shared/domain/domain-error'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'
import { takeLead } from './take-lead'

export interface ReceiveLeadPorts {
  integrations: IntegrationRepository
  events: IntakeEventRepository
  keys: IntakeKeys
  leads: LeadIntake
  unitOfWork: UnitOfWork
}

export class ReceiveLead {
  constructor(private readonly ports: ReceiveLeadPorts) {}

  async execute(key: string, payload: unknown) {
    const integration = await this.ports.integrations.findByKeyHash(this.ports.keys.hash(key))
    if (!integration) throw new DomainError('NOT_FOUND', 'Unknown intake key')

    const crmId = integration.crmId
    const receivedAt = new Date()
    const snapshot = payloadSnapshot(payload)
    await this.ports.integrations.markReceived(crmId, receivedAt)

    const reading = readLeadPayload(payload)
    if (reading.problem) {
      await this.ports.events.record({ crmId, status: 'error', leadId: null, error: reading.problem, payload: snapshot, receivedAt })
      throw new DomainError('INVALID', 'The lead needs a valid phone or email', { reason: 'invalid_payload', problem: reading.problem })
    }

    const fields = await this.withDefaults(integration, reading.fields, reading.extras)
    const note = reading.extras.note
    return this.ports.unitOfWork.run(async () => {
      const result = await takeLead(this.ports.leads, { crmId, actorId: SYSTEM_ACTOR, origin: 'webhook', fields, noteDuplicates: true })
      if (note) await this.ports.leads.addNote(crmId, result.leadId, note)
      await this.ports.events.record({ crmId, ...result, error: null, payload: snapshot, receivedAt })
      return result
    })
  }

  private async withDefaults({ crmId, settings }: WebhookIntegration, fields: LeadFields, extras: PayloadExtras): Promise<LeadFields> {
    const members = await this.ports.leads.members(crmId)
    return {
      ...fields,
      ownerId: chooseOwner(members, extras.ownerEmail, settings.defaultOwnerId),
      source: fields.source ?? settings.defaultSource,
      campaign: fields.campaign ?? settings.defaultCampaign,
    }
  }
}
