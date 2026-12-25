import { useQuery } from '@tanstack/react-query'
import { LeadCaptureSection } from '@/modules/capture'
import { MetaAdsSection } from '@/modules/conversions'
import { Forbidden } from '@/modules/core/components/Forbidden'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { ConvertToAgencySection } from '@/modules/crm-settings/components/ConvertToAgencySection'
import { CrmTypeSection } from '@/modules/crm-settings/components/CrmTypeSection'
import { DeleteCrmSection } from '@/modules/crm-settings/components/DeleteCrmSection'
import { canDeleteCrm } from '@/modules/crm-settings/lib/can-delete'
import { canConvertToAgency } from '@/modules/crm-settings/lib/can-convert'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { NotificationSettingsSection } from '@/modules/notifications'
import { authQueries } from '@/modules/auth'
import { useCurrentWorkspace, usePermission } from '@/modules/workspaces'

export function CrmSettingsPage() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()
  const canManageSettings = usePermission('crm:settings:manage')
  const memberships = useQuery(authQueries.me()).data?.memberships ?? []

  if (!canManageSettings) return <Forbidden />

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex max-w-5xl flex-col">
        <CrmTypeSection />
        <LeadCaptureSection />
        <MetaAdsSection />
        <NotificationSettingsSection />
        {canConvertToAgency(crm) && <ConvertToAgencySection />}
        {canDeleteCrm(crm, memberships) && <DeleteCrmSection />}
      </div>
    </>
  )
}
