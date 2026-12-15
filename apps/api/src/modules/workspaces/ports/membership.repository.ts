import type { MemberSince, Membership } from '@/modules/workspaces/domain/membership'

export const MEMBERSHIP_REPOSITORY = Symbol('MembershipRepository')

export interface MembershipRepository {
  listByUser(userId: string): Promise<Membership[]>
  listByOrganization(organizationId: string): Promise<MemberSince[]>
  save(membership: Membership): Promise<void>
  remove(userId: string, organizationId: string): Promise<void>
}
