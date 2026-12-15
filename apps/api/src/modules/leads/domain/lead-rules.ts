import { DomainError } from '@/core/errors/domain-error'
import { DuplicateQuery, type Lead, phoneKeyOf } from '@/modules/leads/domain/lead'
import type { CrmPerson } from '@/modules/leads/domain/crm-person'

export function duplicateQueryFor(fields: { email: string | null; phone: string | null }, excludeLeadId?: string): DuplicateQuery {
  return { email: fields.email, phoneKey: phoneKeyOf(fields.phone), excludeLeadId }
}

export function duplicateLeadError(existing: Lead) {
  return new DomainError('CONFLICT', 'A lead with this phone or email already exists', {
    reason: 'duplicate_lead',
    existingLeadId: existing.id,
  })
}

export function assertOwnerBelongsToCrm(ownerId: string | null | undefined, people: CrmPerson[]) {
  if (!ownerId) return
  if (!people.some((person) => person.userId === ownerId)) {
    throw new DomainError('INVALID', 'The owner must be a user of this CRM', { reason: 'unknown_owner' })
  }
}

export function leadNotFound() {
  return new DomainError('NOT_FOUND', 'Lead not found')
}

export function unknownStage() {
  return new DomainError('INVALID', 'The stage does not belong to this CRM', { reason: 'unknown_stage' })
}

export function assertCanDelete(lead: Lead) {
  if (lead.status === 'discarded') return
  throw new DomainError('CONFLICT', 'Discard the lead before deleting it', { reason: 'lead_not_discarded' })
}

export function leadIsDiscarded() {
  return new DomainError('CONFLICT', 'Restore the lead before moving it', { reason: 'lead_discarded' })
}
