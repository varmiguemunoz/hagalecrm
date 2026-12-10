import { can } from '@hagalecrm/shared'
import { LuColumns3, LuInbox, LuListChecks, LuRadioTower, LuSettings, LuUsers } from 'react-icons/lu'
import { capturePath } from '@/modules/capture'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { useT } from '@/modules/core/lib/i18n'
import { leadsPath, pipelinePath } from '@/modules/leads'
import { layoutsMessages } from '@/modules/layouts/messages'
import { crmPath, type CurrentWorkspace, useOverviewItem } from '@/modules/workspaces'

export function useCrmNavigationItems(crm: CurrentWorkspace): NavigationItem[] {
  const t = useT(layoutsMessages)
  const overview = useOverviewItem(crmPath(crm.id))

  const pipeline = { path: pipelinePath(crm.id), label: t('navPipeline'), icon: <LuColumns3 /> }
  const leads = { path: leadsPath(crm.id), label: t('navLeads'), icon: <LuInbox /> }
  const tasks = {
    path: `${crmPath(crm.id)}/tasks`,
    label: t(can(crm.role, 'crm:tasks:read_all') ? 'navTeamTasks' : 'navTasks'),
    icon: <LuListChecks />,
  }
  const capture = { path: capturePath(crm.id), label: t('navCapture'), icon: <LuRadioTower /> }
  const users = { path: `${crmPath(crm.id)}/users`, label: t('navCrmUsers'), icon: <LuUsers /> }
  const settings = { path: `${crmPath(crm.id)}/settings`, label: t('navSettings'), icon: <LuSettings /> }
  const canManage = can(crm.role, 'crm:settings:manage')
  return [overview, pipeline, leads, tasks, canManage && capture, can(crm.role, 'crm:users:manage') && users, canManage && settings].filter(
    (item) => item !== false,
  )
}
