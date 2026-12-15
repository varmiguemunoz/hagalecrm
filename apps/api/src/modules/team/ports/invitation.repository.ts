import type { Invitation, NewInvitation } from '@/modules/team/domain/invitation'

export const INVITATION_REPOSITORY = Symbol('InvitationRepository')

export interface InvitationRepository {
  create(invitation: NewInvitation): Promise<Invitation>
  findById(id: string): Promise<Invitation | null>
  findByTokenHash(tokenHash: string): Promise<Invitation | null>
  listPending(organizationId: string): Promise<Invitation[]>
  markAccepted(id: string, userId: string): Promise<void>
  revoke(id: string): Promise<void>
}
