import { can } from '@hagalecrm/shared'
import { LuBuilding2, LuUsers } from 'react-icons/lu'
import { agencyCrmsPath } from '@/modules/agency-crms'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { useT } from '@/modules/core/lib/i18n'
import { layoutsMessages } from '@/modules/layouts/messages'
import { agencyPath, type CurrentWorkspace, useOverviewItem } from '@/modules/workspaces'

export function useAgencyNavigationItems(agency: CurrentWorkspace): NavigationItem[] {
  const t = useT(layoutsMessages)
  const overview = useOverviewItem(agencyPath(agency.id))

  const crms = { path: agencyCrmsPath(agency.id), label: t('navCrms'), icon: <LuBuilding2 /> }
  const team = { path: `${agencyPath(agency.id)}/team`, label: t('navAgencyTeam'), icon: <LuUsers /> }
  return can(agency.role, 'agency:team:manage') ? [overview, crms, team] : [overview, crms]
}
