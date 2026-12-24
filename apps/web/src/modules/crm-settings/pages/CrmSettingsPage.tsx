import { LeadCaptureSection } from '@/modules/capture'
import { Forbidden } from '@/modules/core/components/Forbidden'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { ConvertToAgencySection } from '@/modules/crm-settings/components/ConvertToAgencySection'
import { CrmTypeSection } from '@/modules/crm-settings/components/CrmTypeSection'
import { canConvertToAgency } from '@/modules/crm-settings/lib/can-convert'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { NotificationSettingsSection } from '@/modules/notifications'
import { useCurrentWorkspace, usePermission } from '@/modules/workspaces'

export function CrmSettingsPage() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()
  const canManageSettings = usePermission('crm:settings:manage')

  if (!canManageSettings) return <Forbidden />

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex max-w-5xl flex-col">
        <CrmTypeSection />
        <LeadCaptureSection />
        <NotificationSettingsSection />
        {canConvertToAgency(crm) && <ConvertToAgencySection />}
      </div>
    </>
  )
}
