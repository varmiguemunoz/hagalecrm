import type { WorkspaceMember } from '@/modules/organizations/domain/workspace-members'

export function defaultRecipientIds(members: WorkspaceMember[]) {
  const ownAdmins = members.filter((member) => member.source === 'direct' && member.role === 'admin')
  const recipients = ownAdmins.length > 0 ? ownAdmins : members.filter((member) => member.source === 'agency')
  return recipients.map((member) => member.userId)
}
