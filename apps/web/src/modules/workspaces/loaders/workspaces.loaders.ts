import type { WorkspaceRef } from '@hagalecrm/shared'
import { type LoaderFunctionArgs, redirect } from 'react-router'
import { authQueries } from '@/modules/auth'
import { queryClient } from '@/modules/core/lib/query-client'
import { workspacesQueries } from '@/modules/workspaces/hooks/workspaces.queries'
import { chooseEntryPath } from '@/modules/workspaces/lib/choose-entry-path'
import { workspacesService } from '@/modules/workspaces/services/workspaces.service'

function rememberWorkspace(workspace: WorkspaceRef) {
  queryClient.setQueryData(authQueries.me().queryKey, (me) => me && { ...me, lastContext: workspace })
  workspacesService.saveLastContext(workspace).catch(() => undefined)
}

export async function entryLoader() {
  const me = await queryClient.fetchQuery({ ...authQueries.me(), staleTime: 0 })
  return redirect(chooseEntryPath(me))
}

export async function meLoader() {
  await queryClient.ensureQueryData(authQueries.me())
  return null
}

export async function agencyLoader({ params }: LoaderFunctionArgs) {
  const agencyId = params.agencyId ?? ''
  await Promise.all([queryClient.ensureQueryData(workspacesQueries.agency(agencyId)), queryClient.ensureQueryData(authQueries.me())])
  rememberWorkspace({ kind: 'agency', id: agencyId })
  return null
}

export async function crmLoader({ params }: LoaderFunctionArgs) {
  const crmId = params.crmId ?? ''
  await Promise.all([queryClient.ensureQueryData(workspacesQueries.crm(crmId)), queryClient.ensureQueryData(authQueries.me())])
  rememberWorkspace({ kind: 'crm', id: crmId })
  return null
}
