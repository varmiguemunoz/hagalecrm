import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { ConvertToAgencySection } from '@/modules/crm-settings/components/ConvertToAgencySection'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { StagesEditor } from '@/modules/leads'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function CrmSettingsPage() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex flex-col gap-14">
        <StagesEditor crmId={crm.id} />
        {crm.parentAgencyId === null ? <ConvertToAgencySection /> : <p className="text-sm text-muted">{t('belongsToAgency')}</p>}
      </div>
    </>
  )
}
