import { can } from '@hagalecrm/shared'
import { LuBuilding2, LuColumns3, LuFileText, LuInbox, LuListChecks, LuRadioTower, LuSettings, LuUsers } from 'react-icons/lu'
import { activitiesMessages } from '@/modules/activities'
import { agencyCrmsMessages, agencyCrmsPath, crmAgreementPath } from '@/modules/agency-crms'
import { captureMessages, capturePath } from '@/modules/capture'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { useT } from '@/modules/core/lib/i18n'
import { canConvertToAgency, crmSettingsMessages } from '@/modules/crm-settings'
import { leadsMessages, leadsPath, pipelineMessages, pipelinePath } from '@/modules/leads'
import { teamMessages } from '@/modules/team'
import { agencyPath, crmPath, type CurrentWorkspace, useOverviewItem } from '@/modules/workspaces'

export function useAgencyNavigationItems(agency: CurrentWorkspace): NavigationItem[] {
  const t = useT(agencyCrmsMessages)
  const tTeam = useT(teamMessages)
  const overview = useOverviewItem(agencyPath(agency.id))

  const crms = { path: agencyCrmsPath(agency.id), label: t('navCrms'), icon: <LuBuilding2 /> }
  const team = { path: `${agencyPath(agency.id)}/team`, label: tTeam('navAgencyTeam'), icon: <LuUsers /> }
  return can(agency.role, 'agency:team:manage') ? [overview, crms, team] : [overview, crms]
}

export function useCrmNavigationItems(crm: CurrentWorkspace): NavigationItem[] {
  const t = useT(agencyCrmsMessages)
  const tTeam = useT(teamMessages)
  const tSettings = useT(crmSettingsMessages)
  const tLeads = useT(leadsMessages)
  const tPipeline = useT(pipelineMessages)
  const tActivities = useT(activitiesMessages)
  const tCapture = useT(captureMessages)
  const overview = useOverviewItem(crmPath(crm.id))
  const seesAgreement = crm.parentAgencyId !== null && can(crm.role, 'crm:agreement:read')

  const pipeline = { path: pipelinePath(crm.id), label: tPipeline('navPipeline'), icon: <LuColumns3 /> }
  const leads = { path: leadsPath(crm.id), label: tLeads('navLeads'), icon: <LuInbox /> }
  const tasks = { path: `${crmPath(crm.id)}/tasks`, label: tActivities('navTasks'), icon: <LuListChecks /> }
  const capture = { path: capturePath(crm.id), label: tCapture('navCapture'), icon: <LuRadioTower /> }
  const users = { path: `${crmPath(crm.id)}/users`, label: tTeam('navCrmUsers'), icon: <LuUsers /> }
  const agreement = { path: crmAgreementPath(crm.id), label: t('navAgreement'), icon: <LuFileText /> }
  const settings = { path: `${crmPath(crm.id)}/settings`, label: tSettings('navSettings'), icon: <LuSettings /> }
  const canManage = can(crm.role, 'crm:settings:manage')
  return [
    overview,
    pipeline,
    leads,
    tasks,
    canManage && capture,
    can(crm.role, 'crm:users:manage') && users,
    seesAgreement && agreement,
    canConvertToAgency(crm) && settings,
  ].filter((item) => item !== false)
}
