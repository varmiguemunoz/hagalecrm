import {
  invitationPreviewSchema,
  type InviteMembers,
  inviteMembersResultSchema,
  type Role,
  teamSchema,
  workspaceRefSchema,
  type WorkspaceRef,
} from '@hagalecrm/shared'
import { http } from '@/modules/core/lib/http'

export function teamPath({ kind, id }: WorkspaceRef) {
  return kind === 'agency' ? `/agencies/${id}/team` : `/crms/${id}/team`
}

export const teamService = {
  get: async (workspace: WorkspaceRef) => {
    const response = await http.get(teamPath(workspace))
    return teamSchema.parse(response.data)
  },

  inviteMany: async (workspace: WorkspaceRef, batch: InviteMembers) => {
    const response = await http.post(`${teamPath(workspace)}/invitations/batch`, batch)
    return inviteMembersResultSchema.parse(response.data).results
  },

  revokeInvitation: async (workspace: WorkspaceRef, invitationId: string) => {
    await http.delete(`${teamPath(workspace)}/invitations/${invitationId}`)
  },

  changeRole: async (workspace: WorkspaceRef, userId: string, role: Role) => {
    await http.patch(`${teamPath(workspace)}/members/${encodeURIComponent(userId)}`, { role })
  },

  removeMember: async (workspace: WorkspaceRef, userId: string) => {
    await http.delete(`${teamPath(workspace)}/members/${encodeURIComponent(userId)}`)
  },

  previewInvitation: async (token: string) => {
    const response = await http.get(`/invitations/${encodeURIComponent(token)}`)
    return invitationPreviewSchema.parse(response.data)
  },

  acceptInvitation: async (token: string) => {
    const response = await http.post(`/invitations/${encodeURIComponent(token)}/accept`)
    return workspaceRefSchema.parse(response.data)
  },
}
