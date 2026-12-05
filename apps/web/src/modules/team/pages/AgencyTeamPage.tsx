import { useT } from '@/modules/core/lib/i18n'
import { TeamPanel } from '@/modules/team/components/TeamPanel'
import { AGENCY_ROLES } from '@/modules/team/lib/roles'
import { teamMessages } from '@/modules/team/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function AgencyTeamPage() {
  const t = useT(teamMessages)
  const agency = useCurrentWorkspace()

  return (
    <TeamPanel
      workspace={{ kind: 'agency', id: agency.id }}
      roles={AGENCY_ROLES}
      title={t('agencyTeamTitle')}
      description={t('agencyTeamDescription')}
    />
  )
}
