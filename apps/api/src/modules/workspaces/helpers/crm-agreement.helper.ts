import { DomainError } from '@/core/errors/domain-error'
import type { CrmAgreementTerms } from '@/modules/workspaces/types/crm-agreement.types'

function assertValidAgreement({ estimatedLeadsMin, estimatedLeadsMax }: CrmAgreementTerms) {
  if (estimatedLeadsMin === null || estimatedLeadsMax === null) return
  if (estimatedLeadsMax < estimatedLeadsMin) throw new DomainError('INVALID', 'The estimated maximum must be at least the minimum')
}

export { assertValidAgreement }
