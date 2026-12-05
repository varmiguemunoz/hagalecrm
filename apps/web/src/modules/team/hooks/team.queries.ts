import type { WorkspaceRef } from '@hagalecrm/shared'
import { queryOptions } from '@tanstack/react-query'
import { teamService } from '@/modules/team/services/team.service'

export const teamQueries = {
  team: (workspace: WorkspaceRef) =>
    queryOptions({
      queryKey: ['team', workspace.kind, workspace.id],
      queryFn: () => teamService.get(workspace),
    }),

  invitation: (token: string) =>
    queryOptions({
      queryKey: ['invitation', token],
      queryFn: () => teamService.previewInvitation(token),
      staleTime: 0,
    }),
}
