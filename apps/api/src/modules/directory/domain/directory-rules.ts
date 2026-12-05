import { DomainError } from '@/shared/domain/domain-error'

export function contactNotFound() {
  return new DomainError('NOT_FOUND', 'Contact not found')
}

export function companyNotFound() {
  return new DomainError('NOT_FOUND', 'Company not found')
}

export function unknownCompany() {
  return new DomainError('INVALID', 'The company does not belong to this CRM', { reason: 'unknown_company' })
}

export function normalizeContactEmail(email: string | null | undefined) {
  const trimmed = email?.trim().toLowerCase()
  return trimmed ? trimmed : null
}
