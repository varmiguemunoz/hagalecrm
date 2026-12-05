import { DomainError } from '@/shared/domain/domain-error'
import type { CrmPerson } from './crm-people'
import { type Lead, phoneKeyOf } from './lead'
import type { LeadDirectory } from './lead-directory'
import type { DuplicateQuery } from './lead.repository'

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

export async function assertDirectoryLinks(
  crmId: string,
  links: { contactId?: string | null; companyId?: string | null },
  directory: LeadDirectory,
) {
  if (links.contactId && !(await directory.contactExists(crmId, links.contactId))) {
    throw new DomainError('INVALID', 'The contact does not belong to this CRM', { reason: 'unknown_contact' })
  }
  if (links.companyId && !(await directory.companyExists(crmId, links.companyId))) {
    throw new DomainError('INVALID', 'The company does not belong to this CRM', { reason: 'unknown_company' })
  }
}

export function leadNotFound() {
  return new DomainError('NOT_FOUND', 'Lead not found')
}

export function unknownStage() {
  return new DomainError('INVALID', 'The stage does not belong to this CRM', { reason: 'unknown_stage' })
}

export function leadIsDiscarded() {
  return new DomainError('CONFLICT', 'Restore the lead before moving it', { reason: 'lead_discarded' })
}
