import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuArrowUpRight, LuFileText, LuPause, LuPencil, LuPlay } from 'react-icons/lu'
import { useParams } from 'react-router'
import { AgreementSummary } from '@/modules/agency-crms/components/AgreementSummary'
import { CrmStatusBadge } from '@/modules/agency-crms/components/CrmStatusBadge'
import { useChangeCrmStatus } from '@/modules/agency-crms/hooks/agency-crm.mutations'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { agencyCrmAgreementPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate } from '@/modules/core/lib/format'
import { Can, crmPath, useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'

export function AgencyCrmPage() {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const agency = useCurrentWorkspace()
  const { crmId = '' } = useParams()
  const { data: crm } = useSuspenseQuery(agencyCrmsQueries.detail(agency.id, crmId))
  const changeStatus = useChangeCrmStatus(agency.id, crm)
  const [isPauseDialogOpen, setIsPauseDialogOpen] = useState(false)
  const isActive = crm.status === 'active'

  const pause = () => {
    setIsPauseDialogOpen(false)
    changeStatus.mutate('inactive')
  }

  const statusButton = isActive ? (
    <Button variant="secondary" icon={<LuPause aria-hidden />} onClick={() => setIsPauseDialogOpen(true)}>
      {t('pauseCrm')}
    </Button>
  ) : (
    <Button
      variant="secondary"
      icon={<LuPlay aria-hidden />}
      isLoading={changeStatus.isPending}
      onClick={() => changeStatus.mutate('active')}
    >
      {t('resumeCrm')}
    </Button>
  )

  const actions = (
    <>
      <Can permission="agency:crms:manage">{statusButton}</Can>
      <ButtonLink to={crmPath(crm.id)} icon={<LuArrowUpRight aria-hidden />}>
        {t('openCrm')}
      </ButtonLink>
    </>
  )

  const agreementLink = (
    <ButtonLink to={agencyCrmAgreementPath(agency.id, crm.id)} variant="secondary" icon={<LuPencil aria-hidden />}>
      {crm.agreement ? t('editAgreement') : t('defineAgreement')}
    </ButtonLink>
  )

  return (
    <>
      <PageHeader title={crm.name} actions={actions} />
      <div className="-mt-6 mb-10 flex flex-wrap items-center gap-3 text-sm text-muted">
        <CrmStatusBadge status={crm.status} />
        <span>{t('createdOn', { date: formatLongDate(crm.createdAt, locale) })}</span>
      </div>

      <section aria-labelledby="agreement-title" className="flex flex-col gap-4">
        <div className="flex max-w-2xl flex-wrap items-center justify-between gap-3">
          <h2 id="agreement-title" className="title-display text-section-title">
            {t('agreementTitle')}
          </h2>
          {crm.agreement && <Can permission="agency:crms:manage">{agreementLink}</Can>}
        </div>
        {crm.agreement ? (
          <AgreementSummary agreement={crm.agreement} />
        ) : (
          <StateMessage
            icon={<LuFileText aria-hidden className="size-5" />}
            title={t('noAgreementTitle')}
            body={t('noAgreementBody')}
            action={<Can permission="agency:crms:manage">{agreementLink}</Can>}
          />
        )}
      </section>

      <ConfirmDialog
        isOpen={isPauseDialogOpen}
        title={t('pauseTitle', { name: crm.name })}
        body={t('pauseBody')}
        confirmLabel={t('pauseCrm')}
        onConfirm={pause}
        onClose={() => setIsPauseDialogOpen(false)}
      />
    </>
  )
}
