import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { DomainError } from '@/core/errors/domain-error'
import { SYSTEM_ACTOR } from '@/modules/activities'
import { invalidPayload, unknownIntakeKey } from '@/modules/intake/errors/intake.errors'
import { chooseOwner } from '@/modules/intake/helpers/lead-owner.helper'
import { type PayloadExtras, type PayloadReading, readLeadPayload } from '@/modules/intake/helpers/lead-payload.helper'
import { hashIntakeKey } from '@/modules/intake/helpers/intake-key.helper'
import { payloadSnapshot } from '@/modules/intake/helpers/payload-snapshot.helper'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { IntakeAlarmService } from '@/modules/intake/services/intake-alarm.service'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import type { WebhookIntegration } from '@/modules/intake/types/integration.types'
import type { LeadFields } from '@/modules/leads'
import { OrganizationRepository } from '@/modules/workspaces'

const UNEXPECTED_ERROR = 'unexpected_error'

type LeadReading = Extract<PayloadReading, { problem: null }>

@Injectable()
class LeadIntakeService {
  constructor(
    private readonly integrations: IntegrationRepository,
    private readonly events: IntakeEventRepository,
    private readonly leads: IntakeLeadsService,
    private readonly unitOfWork: UnitOfWork,
    private readonly alarms: IntakeAlarmService,
    private readonly organizations: OrganizationRepository,
  ) {}

  async receive(key: string, payload: unknown) {
    const integration = await this.integrations.findByKeyHash(hashIntakeKey(key))
    if (!integration) throw unknownIntakeKey()
    if (!(await this.organizations.findById(integration.crmId))) throw unknownIntakeKey()

    const crmId = integration.crmId
    const receivedAt = new Date()
    const snapshot = payloadSnapshot(payload)
    await this.integrations.markReceived(crmId, receivedAt)

    const reading = readLeadPayload(payload, receivedAt)
    if (reading.problem) {
      await this.events.record({ crmId, status: 'error', leadId: null, error: reading.problem, payload: snapshot, receivedAt })
      await this.alarms.invalidPayload(crmId, reading.problem)
      throw invalidPayload(reading.problem)
    }

    try {
      return await this.save(integration, reading, snapshot, receivedAt)
    } catch (error) {
      if (error instanceof DomainError) throw error
      await this.events.record({ crmId, status: 'error', leadId: null, error: UNEXPECTED_ERROR, payload: snapshot, receivedAt })
      await this.alarms.failed(crmId, error)
      throw error
    }
  }

  private async save(integration: WebhookIntegration, reading: LeadReading, payload: string, receivedAt: Date) {
    const crmId = integration.crmId
    const fields = await this.withDefaults(integration, reading.fields, reading.extras)
    const note = reading.extras.note
    return this.unitOfWork.run(async () => {
      const result = await this.leads.take({ crmId, actorId: SYSTEM_ACTOR, origin: 'webhook', fields, noteDuplicates: true })
      if (note) await this.leads.addNote(crmId, result.leadId, note)
      await this.events.record({ crmId, ...result, error: null, payload, receivedAt })
      return result
    })
  }

  private async withDefaults({ crmId, settings }: WebhookIntegration, fields: LeadFields, extras: PayloadExtras): Promise<LeadFields> {
    const members = await this.leads.members(crmId)
    return {
      ...fields,
      ownerId: chooseOwner(members, extras.ownerEmail, settings.defaultOwnerId),
    }
  }
}

export { LeadIntakeService }
