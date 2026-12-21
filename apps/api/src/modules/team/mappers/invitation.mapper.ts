import type { InvitationDocument } from '@/modules/team/schemas/invitation.schema'
import type { Invitation } from '@/modules/team/types/invitation.types'

function toInvitation(document: InvitationDocument): Invitation {
  return {
    id: document._id.toString(),
    organizationId: document.organizationId.toString(),
    email: document.email,
    role: document.role,
    status: document.status,
    tokenHash: document.tokenHash,
    invitedBy: document.invitedBy,
    language: document.language,
    expiresAt: document.expiresAt,
    createdAt: document.createdAt,
    acceptedBy: document.acceptedBy,
  }
}

export { toInvitation }
