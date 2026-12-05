import type { AgencyCrmRow } from '@hagalecrm/shared'
import { LuBuilding2 } from 'react-icons/lu'
import { Link } from 'react-router'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatMoney, formatNumber } from '@/modules/core/utils/format'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { crmPath } from '@/modules/workspaces'

function useCrmColumns(): Column<AgencyCrmRow>[] {
  const t = useT(dashboardsMessages)
  const { locale } = useLocale()
  const number = (value: number) => formatNumber(value, locale)
  const money = (row: AgencyCrmRow, cents: number | null) =>
    cents === null || !row.currency ? t('empty') : formatMoney(cents, row.currency, locale)

  return [
    {
      key: 'crm',
      header: t('columnCrm'),
      cell: (row) => (
        <span className="flex items-center gap-2 whitespace-nowrap">
          <Link to={crmPath(row.crmId)} className="font-semibold underline-offset-4 hover:underline">
            {row.name}
          </Link>
          {row.status === 'inactive' && <Badge>{t('paused')}</Badge>}
        </span>
      ),
    },
    { key: 'delivered', header: t('delivered'), align: 'end', cell: (row) => number(row.totals.delivered) },
    { key: 'qualified', header: t('qualified'), align: 'end', cell: (row) => number(row.totals.qualified) },
    { key: 'won', header: t('won'), align: 'end', cell: (row) => number(row.totals.won) },
    {
      key: 'guarantee',
      header: t('columnGuarantee'),
      cell: (row) =>
        row.guarantee ? (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <span className="tabular-nums">
              {number(row.guarantee.deliveredThisMonth)} / {number(row.guarantee.guaranteedLeadsPerMonth)}
            </span>
            <Badge tone={row.guarantee.isBelowPace ? 'warning' : 'success'}>
              {row.guarantee.isBelowPace ? t('belowPace') : t('onPace')}
            </Badge>
          </span>
        ) : (
          t('empty')
        ),
    },
    { key: 'costPerLead', header: t('columnCostPerLead'), align: 'end', cell: (row) => money(row, row.costPerLeadCents) },
    { key: 'costPerQualified', header: t('columnCostPerQualified'), align: 'end', cell: (row) => money(row, row.costPerQualifiedCents) },
  ]
}

export function AgencyCrmsTable({ rows, isRefreshing }: { rows: AgencyCrmRow[]; isRefreshing: boolean }) {
  const t = useT(dashboardsMessages)
  const columns = useCrmColumns()

  return (
    <DataTable
      caption={t('crmsCaption')}
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.crmId}
      isRefreshing={isRefreshing}
      emptyState={<StateMessage icon={<LuBuilding2 aria-hidden className="size-5" />} title={t('noCrmsTitle')} body={t('noCrmsBody')} />}
    />
  )
}
