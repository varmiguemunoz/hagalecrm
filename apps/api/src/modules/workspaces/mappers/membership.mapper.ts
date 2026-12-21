import type { MembershipDocument } from '@/modules/workspaces/schemas/membership.schema'
import type { MemberSince, Membership } from '@/modules/workspaces/types/membership.types'

function toMembership(document: MembershipDocument): Membership {
  return {
    userId: document.userId,
    organizationId: document.organizationId.toString(),
    role: document.role,
  }
}

function toMemberSince(document: MembershipDocument): MemberSince {
  return { ...toMembership(document), joinedAt: document.createdAt }
}

export { toMemberSince, toMembership }
