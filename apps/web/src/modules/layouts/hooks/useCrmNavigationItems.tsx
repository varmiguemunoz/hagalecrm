import { can } from '@hagalecrm/shared'
import { LuColumns3, LuInbox, LuListChecks, LuRadioTower, LuSettings, LuUsers } from 'react-icons/lu'
import { activitiesMessages } from '@/modules/activities'
import { captureMessages, capturePath } from '@/modules/capture'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { useT } from '@/modules/core/lib/i18n'
import { canConvertToAgency, crmSettingsMessages } from '@/modules/crm-settings'
import { leadsMessages, leadsPath, pipelineMessages, pipelinePath } from '@/modules/leads'
import { teamMessages } from '@/modules/team'
import { crmPath, type CurrentWorkspace, useOverviewItem } from '@/modules/workspaces'

export function useCrmNavigationItems(crm: CurrentWorkspace): NavigationItem[] {
  const tTeam = useT(teamMessages)
  const tSettings = useT(crmSettingsMessages)
  const tLeads = useT(leadsMessages)
  const tPipeline = useT(pipelineMessages)
  const tActivities = useT(activitiesMessages)
  const tCapture = useT(captureMessages)
  const overview = useOverviewItem(crmPath(crm.id))

  const pipeline = { path: pipelinePath(crm.id), label: tPipeline('navPipeline'), icon: <LuColumns3 /> }
  const leads = { path: leadsPath(crm.id), label: tLeads('navLeads'), icon: <LuInbox /> }
  const tasks = {
    path: `${crmPath(crm.id)}/tasks`,
    label: tActivities(can(crm.role, 'crm:tasks:read_all') ? 'navTeamTasks' : 'navTasks'),
    icon: <LuListChecks />,
  }
  const capture = { path: capturePath(crm.id), label: tCapture('navCapture'), icon: <LuRadioTower /> }
  const users = { path: `${crmPath(crm.id)}/users`, label: tTeam('navCrmUsers'), icon: <LuUsers /> }
  const settings = { path: `${crmPath(crm.id)}/settings`, label: tSettings('navSettings'), icon: <LuSettings /> }
  const canManage = can(crm.role, 'crm:settings:manage')
  return [
    overview,
    pipeline,
    leads,
    tasks,
    canManage && capture,
    can(crm.role, 'crm:users:manage') && users,
    canConvertToAgency(crm) && settings,
  ].filter((item) => item !== false)
}
