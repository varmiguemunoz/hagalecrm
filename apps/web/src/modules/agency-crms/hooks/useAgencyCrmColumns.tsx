import type { AgencyCrmSummary } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { CrmStatusBadge } from '@/modules/agency-crms/components/CrmStatusBadge'
import { agencyCrmPath } from '@/modules/agency-crms/lib/agency-crm-paths'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatLongDate, formatMoney, formatNumber } from '@/modules/core/lib/format'
import type { Column } from '@/modules/core/types/table.types'

export function useAgencyCrmColumns(agencyId: string): Column<AgencyCrmSummary>[] {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()

  return [
    {
      key: 'name',
      header: t('columnCrm'),
      cell: (crm) => (
        <Link to={agencyCrmPath(agencyId, crm.id)} className="font-semibold underline-offset-4 hover:underline">
          {crm.name}
        </Link>
      ),
    },
    { key: 'status', header: t('columnStatus'), cell: (crm) => <CrmStatusBadge status={crm.status} /> },
    {
      key: 'guarantee',
      header: t('columnGuarantee'),
      align: 'end',
      cell: (crm) =>
        crm.agreement ? (
          t('perMonth', { count: formatNumber(crm.agreement.guaranteedLeadsPerMonth, locale) })
        ) : (
          <span className="text-muted">{t('noAgreement')}</span>
        ),
    },
    {
      key: 'price',
      header: t('columnPrice'),
      align: 'end',
      cell: (crm) =>
        crm.agreement ? (
          formatMoney(crm.agreement.monthlyPriceCents, crm.agreement.currency, locale)
        ) : (
          <span className="text-muted">—</span>
        ),
    },
    { key: 'created', header: t('columnCreated'), cell: (crm) => formatLongDate(crm.createdAt, locale) },
  ]
}
