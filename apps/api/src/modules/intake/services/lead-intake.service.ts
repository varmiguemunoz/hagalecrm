import { Injectable } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { DomainError } from '@/core/errors/domain-error'
import { SYSTEM_ACTOR } from '@/modules/activities'
import { invalidPayload, unknownIntakeKey } from '@/modules/intake/errors/intake.errors'
import { chooseOwner } from '@/modules/intake/helpers/lead-owner.helper'
import { type PayloadExtras, type PayloadReading, readLeadPayload } from '@/modules/intake/helpers/lead-payload.helper'
import { DeadlineError, withDeadline } from '@/modules/intake/helpers/deadline.helper'
import { hashIntakeKey } from '@/modules/intake/helpers/intake-key.helper'
import { payloadSnapshot } from '@/modules/intake/helpers/payload-snapshot.helper'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import { IntegrationRepository } from '@/modules/intake/repositories/integration.repository'
import { IntakeAlarmService } from '@/modules/intake/services/intake-alarm.service'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import { IntakeRetryQueue } from '@/modules/intake/services/intake-retry-queue.service'
import type { WebhookIntegration } from '@/modules/intake/types/integration.types'
import type { PendingIntake } from '@/modules/intake/types/pending-intake.types'
import type { LeadFields } from '@/modules/leads'
import { OrganizationRepository } from '@/modules/workspaces'

const ANSWER_WITHIN_MS = 8_000
const RETRY_AFTER_ERROR_MS = 15_000
const RETRY_AFTER_DEADLINE_MS = 150_000
const QUEUED = { status: 'queued', leadId: null } as const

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
    private readonly retries: IntakeRetryQueue,
  ) {}

  async receive(key: string, payload: unknown) {
    const intake = { keyHash: hashIntakeKey(key), payload, receivedAt: new Date() }
    try {
      return await withDeadline(this.process(intake), ANSWER_WITHIN_MS)
    } catch (error) {
      if (error instanceof DomainError) throw error
      return this.keepForRetry(intake, error)
    }
  }

  async process({ keyHash, payload, receivedAt }: PendingIntake) {
    const integration = await this.integrations.findByKeyHash(keyHash)
    if (!integration) throw unknownIntakeKey()
    if (!(await this.organizations.findById(integration.crmId))) throw unknownIntakeKey()

    const crmId = integration.crmId
    const snapshot = payloadSnapshot(payload)
    await this.integrations.markReceived(crmId, receivedAt)

    const reading = readLeadPayload(payload, receivedAt)
    if (reading.problem) {
      await this.events.record({ crmId, status: 'error', leadId: null, error: reading.problem, payload: snapshot, receivedAt })
      await this.alarms.invalidPayload(crmId, reading.problem)
      throw invalidPayload(reading.problem)
    }

    return this.save(integration, reading, snapshot, receivedAt)
  }

  private async keepForRetry(intake: PendingIntake, cause: unknown) {
    const delayMs = cause instanceof DeadlineError ? RETRY_AFTER_DEADLINE_MS : RETRY_AFTER_ERROR_MS
    try {
      await this.retries.add(intake, delayMs)
    } catch (error) {
      void this.alarms.lost(error)
      throw cause
    }
    void this.alarms.queued(cause)
    return QUEUED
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
