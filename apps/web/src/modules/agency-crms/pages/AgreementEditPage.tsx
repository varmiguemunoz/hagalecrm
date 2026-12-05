import { useSuspenseQuery } from '@tanstack/react-query'
import { useParams } from 'react-router'
import { AgreementForm } from '@/modules/agency-crms/components/AgreementForm'
import { useSaveAgreement } from '@/modules/agency-crms/hooks/agency-crm.mutations'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { agencyCrmPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function AgreementEditPage() {
  const t = useT(agencyCrmsMessages)
  const agency = useCurrentWorkspace()
  const { crmId = '' } = useParams()
  const { data: crm } = useSuspenseQuery(agencyCrmsQueries.detail(agency.id, crmId))
  const saveAgreement = useSaveAgreement(agency.id, crm.id)

  return (
    <>
      <PageHeader title={t('agreementPageTitle', { name: crm.name })} description={t('agreementPageDescription')} />
      <AgreementForm
        agreement={crm.agreement}
        cancelPath={agencyCrmPath(agency.id, crm.id)}
        isSaving={saveAgreement.isPending}
        failureMessage={saveAgreement.isError ? t('saveFailed') : undefined}
        onSave={(agreement) => saveAgreement.mutate(agreement)}
      />
    </>
  )
}
