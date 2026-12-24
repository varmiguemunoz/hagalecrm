import { DomainError } from '@/core/errors/domain-error'

function onlyAgencyDeletesClientCrm() {
  return new DomainError('FORBIDDEN', 'Only the agency can delete a client CRM', { reason: 'agency_only' })
}

export { onlyAgencyDeletesClientCrm }
