import { Forbidden } from '@/modules/core/components/Forbidden'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { ConvertToAgencySection } from '@/modules/crm-settings/components/ConvertToAgencySection'
import { canConvertToAgency } from '@/modules/crm-settings/lib/can-convert'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function CrmSettingsPage() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()

  if (!canConvertToAgency(crm)) return <Forbidden />

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <ConvertToAgencySection />
    </>
  )
}
