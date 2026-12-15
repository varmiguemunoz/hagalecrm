import { Inject, Injectable } from '@nestjs/common'
import { SYSTEM_ACTOR } from '@/modules/activities'
import { payloadSnapshot } from '@/modules/intake/domain/intake-event'
import { INTAKE_KEYS, type IntakeKeys } from '@/modules/intake/ports/intake-keys'
import type { WebhookIntegration } from '@/modules/intake/domain/integration'
import { chooseOwner } from '@/modules/intake/domain/lead-owner'
import { type PayloadExtras, readLeadPayload } from '@/modules/intake/domain/lead-payload'
import { LEAD_INTAKE, type LeadIntake } from '@/modules/intake/ports/lead-intake'
import type { LeadFields } from '@/modules/leads'
import { DomainError } from '@/core/errors/domain-error'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import { takeLead } from '@/modules/intake/application/take-lead'
import { INTAKE_EVENT_REPOSITORY, type IntakeEventRepository } from '@/modules/intake/ports/intake-event.repository'
import { INTEGRATION_REPOSITORY, type IntegrationRepository } from '@/modules/intake/ports/integration.repository'

@Injectable()
export class ReceiveLead {
  constructor(
    @Inject(INTEGRATION_REPOSITORY) private readonly integrations: IntegrationRepository,
    @Inject(INTAKE_EVENT_REPOSITORY) private readonly events: IntakeEventRepository,
    @Inject(INTAKE_KEYS) private readonly keys: IntakeKeys,
    @Inject(LEAD_INTAKE) private readonly leads: LeadIntake,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
  ) {}

  async execute(key: string, payload: unknown) {
    const integration = await this.integrations.findByKeyHash(this.keys.hash(key))
    if (!integration) throw new DomainError('NOT_FOUND', 'Unknown intake key')

    const crmId = integration.crmId
    const receivedAt = new Date()
    const snapshot = payloadSnapshot(payload)
    await this.integrations.markReceived(crmId, receivedAt)

    const reading = readLeadPayload(payload)
    if (reading.problem) {
      await this.events.record({ crmId, status: 'error', leadId: null, error: reading.problem, payload: snapshot, receivedAt })
      throw new DomainError('INVALID', 'The lead needs a valid phone or email', { reason: 'invalid_payload', problem: reading.problem })
    }

    const fields = await this.withDefaults(integration, reading.fields, reading.extras)
    const note = reading.extras.note
    return this.unitOfWork.run(async () => {
      const result = await takeLead(this.leads, { crmId, actorId: SYSTEM_ACTOR, origin: 'webhook', fields, noteDuplicates: true })
      if (note) await this.leads.addNote(crmId, result.leadId, note)
      await this.events.record({ crmId, ...result, error: null, payload: snapshot, receivedAt })
      return result
    })
  }

  private async withDefaults({ crmId, settings }: WebhookIntegration, fields: LeadFields, extras: PayloadExtras): Promise<LeadFields> {
    const members = await this.leads.members(crmId)
    return {
      ...fields,
      ownerId: chooseOwner(members, extras.ownerEmail, settings.defaultOwnerId),
      source: fields.source ?? settings.defaultSource,
      campaign: fields.campaign ?? settings.defaultCampaign,
    }
  }
}
