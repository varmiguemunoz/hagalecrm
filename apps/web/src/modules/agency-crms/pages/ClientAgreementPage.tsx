import { useSuspenseQuery } from '@tanstack/react-query'
import { LuFileText } from 'react-icons/lu'
import { AgreementSummary } from '@/modules/agency-crms/components/AgreementSummary'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { useT } from '@/modules/core/lib/i18n'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function ClientAgreementPage() {
  const t = useT(agencyCrmsMessages)
  const crm = useCurrentWorkspace()
  const { data } = useSuspenseQuery(agencyCrmsQueries.clientAgreement(crm.id))

  return (
    <>
      <PageHeader title={t('clientAgreementTitle')} description={t('clientAgreementDescription')} />
      {data.agreement ? (
        <AgreementSummary agreement={data.agreement} />
      ) : (
        <StateMessage
          icon={<LuFileText aria-hidden className="size-5" />}
          title={t('clientNoAgreementTitle')}
          body={t('clientNoAgreementBody')}
        />
      )}
    </>
  )
}
