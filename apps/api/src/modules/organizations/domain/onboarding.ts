import { DomainError } from '@/shared/domain/domain-error'
import type { Membership } from './membership'

export function assertCanOnboard(userMemberships: Membership[]) {
  if (userMemberships.length > 0) throw new DomainError('CONFLICT', 'You already belong to a workspace')
}
