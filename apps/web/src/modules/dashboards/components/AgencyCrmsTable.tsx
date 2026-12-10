import type { AgencyCrmRow } from '@hagalecrm/shared'
import { LuBuilding2 } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { DataTable } from '@/modules/core/components/table/DataTable'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'
import { useAgencyCrmsColumns } from '@/modules/dashboards/hooks/useAgencyCrmsColumns'

export function AgencyCrmsTable({ rows, isRefreshing }: { rows: AgencyCrmRow[]; isRefreshing: boolean }) {
  const t = useT(dashboardsMessages)
  const columns = useAgencyCrmsColumns()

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
