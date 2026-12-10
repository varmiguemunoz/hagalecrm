import type { InviteMembers, Role, Team, WorkspaceRef } from '@hagalecrm/shared'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useT } from '@/modules/core/lib/i18n'
import { teamQueries } from '@/modules/team/hooks/team.queries'
import { useTeamErrorMessage } from '@/modules/team/hooks/useTeamErrorMessage'
import { teamMessages } from '@/modules/team/messages'
import { teamService } from '@/modules/team/services/team.service'

function useOptimisticTeam(workspace: WorkspaceRef) {
  const queryClient = useQueryClient()
  const errorMessage = useTeamErrorMessage()
  const { queryKey } = teamQueries.team(workspace)

  const apply = async (change: (team: Team) => Team) => {
    await queryClient.cancelQueries({ queryKey })
    const previous = queryClient.getQueryData<Team>(queryKey)
    queryClient.setQueryData<Team>(queryKey, (team) => team && change(team))
    return { previous }
  }

  const rollback = (error: unknown, context?: { previous?: Team }) => {
    queryClient.setQueryData(queryKey, context?.previous)
    toast.error(errorMessage(error))
  }

  const refresh = () => queryClient.invalidateQueries({ queryKey })

  return { apply, rollback, refresh }
}

export function useInviteMembers(workspace: WorkspaceRef) {
  const t = useT(teamMessages)
  const queryClient = useQueryClient()
  const { queryKey } = teamQueries.team(workspace)

  return useMutation({
    mutationFn: (batch: InviteMembers) => teamService.inviteMany(workspace, batch),
    onSuccess: (results) => {
      const sent = results.filter((result) => result.outcome === 'sent')
      if (sent.length === 1) toast.success(t('invitationSent', { email: sent[0]?.email ?? '' }))
      if (sent.length > 1) toast.success(t('invitationsSent', { count: sent.length }))
      return queryClient.invalidateQueries({ queryKey })
    },
  })
}

export function useChangeRole(workspace: WorkspaceRef) {
  const t = useT(teamMessages)
  const team = useOptimisticTeam(workspace)

  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: Role }) => teamService.changeRole(workspace, userId, role),
    onMutate: ({ userId, role }) =>
      team.apply((current) => ({
        ...current,
        members: current.members.map((member) => (member.userId === userId ? { ...member, role } : member)),
      })),
    onError: (error, _variables, context) => team.rollback(error, context),
    onSuccess: () => toast.success(t('roleChanged')),
    onSettled: team.refresh,
  })
}

export function useRemoveMember(workspace: WorkspaceRef) {
  const t = useT(teamMessages)
  const team = useOptimisticTeam(workspace)

  return useMutation({
    mutationFn: ({ userId }: { userId: string; name: string }) => teamService.removeMember(workspace, userId),
    onMutate: ({ userId }) =>
      team.apply((current) => ({ ...current, members: current.members.filter((member) => member.userId !== userId) })),
    onError: (error, _variables, context) => team.rollback(error, context),
    onSuccess: (_result, { name }) => toast.success(t('memberRemoved', { name })),
    onSettled: team.refresh,
  })
}

export function useRevokeInvitation(workspace: WorkspaceRef) {
  const t = useT(teamMessages)
  const team = useOptimisticTeam(workspace)

  return useMutation({
    mutationFn: (invitationId: string) => teamService.revokeInvitation(workspace, invitationId),
    onMutate: (invitationId) =>
      team.apply((current) => ({ ...current, invitations: current.invitations.filter((invitation) => invitation.id !== invitationId) })),
    onError: (error, _variables, context) => team.rollback(error, context),
    onSuccess: () => toast.success(t('invitationCancelled')),
    onSettled: team.refresh,
  })
}
