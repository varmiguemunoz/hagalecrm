import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { SYSTEM_ACTOR } from '@/modules/activities'
import { invalidPayload, unknownIntakeKey } from '@/modules/intake/errors/intake.errors'
import { chooseOwner } from '@/modules/intake/helpers/lead-owner.helper'
import { type PayloadExtras, readLeadPayload } from '@/modules/intake/helpers/lead-payload.helper'
import { hashIntakeKey } from '@/modules/intake/helpers/intake-key.helper'
import { payloadSnapshot } from '@/modules/intake/helpers/payload-snapshot.helper'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import type { WebhookIntegration } from '@/modules/intake/types/integration.types'
import type { LeadFields } from '@/modules/leads'

@Injectable()
class LeadIntakeService {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly events: IntakeEventRepository,
    private readonly leads: IntakeLeadsService,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async receive(key: string, payload: unknown) {
    const integration = await this.integrations.findByKeyHash(hashIntakeKey(key))
    if (!integration) throw unknownIntakeKey()

    const crmId = integration.crmId
    const receivedAt = new Date()
    const snapshot = payloadSnapshot(payload)
    await this.integrations.markReceived(crmId, receivedAt)

    const reading = readLeadPayload(payload)
    if (reading.problem) {
      await this.events.record({ crmId, status: 'error', leadId: null, error: reading.problem, payload: snapshot, receivedAt })
      throw invalidPayload(reading.problem)
    }

    const fields = await this.withDefaults(integration, reading.fields, reading.extras)
    const note = reading.extras.note
    return this.unitOfWork.run(async () => {
      const result = await this.leads.take({ crmId, actorId: SYSTEM_ACTOR, origin: 'webhook', fields, noteDuplicates: true })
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

export { LeadIntakeService }
