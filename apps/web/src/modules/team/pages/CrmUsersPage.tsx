import { useT } from '@/modules/core/lib/i18n'
import { TeamPanel } from '@/modules/team/components/TeamPanel'
import { CRM_ROLES } from '@/modules/team/lib/roles'
import { teamMessages } from '@/modules/team/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function CrmUsersPage() {
  const t = useT(teamMessages)
  const crm = useCurrentWorkspace()

  return (
    <TeamPanel
      workspace={{ kind: 'crm', id: crm.id }}
      roles={CRM_ROLES}
      title={t('crmUsersTitle')}
      description={t('crmUsersDescription')}
    />
  )
}
