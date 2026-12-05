import { SYSTEM_ACTOR } from '@/modules/activities/domain/activity'
import { type IntakeEventRepository, payloadSnapshot } from '@/modules/intake/domain/intake-event'
import type { IntakeKeys } from '@/modules/intake/domain/intake-keys'
import type { IntegrationRepository } from '@/modules/intake/domain/integration'
import { readLeadPayload } from '@/modules/intake/domain/lead-payload'
import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import { DomainError } from '@/shared/domain/domain-error'
import { takeLead } from './take-lead'

export interface ReceiveLeadPorts {
  integrations: IntegrationRepository
  events: IntakeEventRepository
  keys: IntakeKeys
  leads: LeadIntake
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

    const result = await takeLead(this.ports.leads, {
      crmId,
      actorId: SYSTEM_ACTOR,
      origin: 'webhook',
      fields: reading.fields,
      noteDuplicates: true,
    })
    await this.ports.events.record({ crmId, ...result, error: null, payload: snapshot, receivedAt })
    return result
  }
}
