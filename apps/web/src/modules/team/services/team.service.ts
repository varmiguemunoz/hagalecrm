import {
  type InviteMember,
  invitationPreviewSchema,
  pendingInvitationSchema,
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

  invite: async (workspace: WorkspaceRef, invitation: InviteMember) => {
    const response = await http.post(`${teamPath(workspace)}/invitations`, invitation)
    return pendingInvitationSchema.parse(response.data)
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
