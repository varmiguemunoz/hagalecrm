import { can } from '@hagalecrm/shared'
import { LuBuilding2, LuUsers } from 'react-icons/lu'
import { agencyCrmsMessages, agencyCrmsPath } from '@/modules/agency-crms'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { useT } from '@/modules/core/lib/i18n'
import { teamMessages } from '@/modules/team'
import { agencyPath, type CurrentWorkspace, useOverviewItem } from '@/modules/workspaces'

export function useAgencyNavigationItems(agency: CurrentWorkspace): NavigationItem[] {
  const t = useT(agencyCrmsMessages)
  const tTeam = useT(teamMessages)
  const overview = useOverviewItem(agencyPath(agency.id))

  const crms = { path: agencyCrmsPath(agency.id), label: t('navCrms'), icon: <LuBuilding2 /> }
  const team = { path: `${agencyPath(agency.id)}/team`, label: tTeam('navAgencyTeam'), icon: <LuUsers /> }
  return can(agency.role, 'agency:team:manage') ? [overview, crms, team] : [overview, crms]
}
