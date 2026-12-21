import { DomainError } from '@/core/errors/domain-error'
import type { Membership } from '@/modules/workspaces/types/membership.types'

function assertCanOnboard(userMemberships: Membership[]) {
  if (userMemberships.length > 0) throw new DomainError('CONFLICT', 'You already belong to a workspace')
}

export { assertCanOnboard }
