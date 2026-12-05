import { useState } from 'react'
import { LuInbox, LuTrash2 } from 'react-icons/lu'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/modules/core/components/ConfirmDialog'
import { SearchInput } from '@/modules/core/components/SearchInput'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { type Column, DataTable } from '@/modules/core/components/table/DataTable'
import { Pagination } from '@/modules/core/components/table/Pagination'
import { Badge, type BadgeTone } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useSearchParamState, useSearchParamsPatch } from '@/modules/core/hooks/useSearchParamState'
import { useLocale } from '@/modules/core/lib/i18n'
import { formatDateTime, formatMoney } from '@/modules/core/utils/format'
import { type SampleLead, type SampleLeadStatus, sampleLeads } from '@/modules/dev-preview/lib/sample-leads'

const PAGE_SIZE = 10

const STATUS_BADGES: Record<SampleLeadStatus, { label: string; tone: BadgeTone }> = {
  new: { label: 'Nuevo', tone: 'warning' },
  contacted: { label: 'Contactado', tone: 'neutral' },
  qualified: { label: 'Calificado', tone: 'success' },
  lost: { label: 'Perdido', tone: 'danger' },
}

export function SampleLeadsTable() {
  const { locale } = useLocale()
  const [search] = useSearchParamState('q')
  const [pageParam, setPageParam] = useSearchParamState('page')
  const patchSearchParams = useSearchParamsPatch()
  const [isLoading, setIsLoading] = useState(false)
  const [leads, setLeads] = useState(sampleLeads)
  const [leadToDelete, setLeadToDelete] = useState<SampleLead | null>(null)

  const matchingLeads = leads.filter((lead) => lead.name.toLowerCase().includes(search.trim().toLowerCase()))
  const page = Math.max(1, Number(pageParam) || 1)
  const pageRows = matchingLeads.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const changeSearch = (value: string) => {
    patchSearchParams({ q: value, page: '' })
  }

  const deleteLead = () => {
    if (!leadToDelete) return
    setLeads((current) => current.filter((lead) => lead.id !== leadToDelete.id))
    toast.success('Lead eliminado', { description: leadToDelete.name })
    setLeadToDelete(null)
  }

  const columns: Column<SampleLead>[] = [
    { key: 'name', header: 'Lead', cell: (lead) => <span className="font-semibold">{lead.name}</span> },
    { key: 'source', header: 'Fuente', cell: (lead) => (lead.source === 'csv' ? 'CSV' : 'Webhook') },
    {
      key: 'status',
      header: 'Estado',
      cell: (lead) => <Badge tone={STATUS_BADGES[lead.status].tone}>{STATUS_BADGES[lead.status].label}</Badge>,
    },
    { key: 'budget', header: 'Presupuesto', align: 'end', cell: (lead) => formatMoney(lead.budgetInCents, 'COP', locale) },
    { key: 'receivedAt', header: 'Recibido', cell: (lead) => formatDateTime(lead.receivedAt, locale) },
    {
      key: 'actions',
      header: 'Acciones',
      align: 'end',
      cell: (lead) => (
        <Button
          variant="ghost"
          size="sm"
          icon={<LuTrash2 aria-hidden />}
          onClick={() => setLeadToDelete(lead)}
          aria-label={`Eliminar ${lead.name}`}
        >
          Eliminar
        </Button>
      ),
    },
  ]

  const emptyState = (
    <StateMessage
      icon={<LuInbox aria-hidden className="size-5" />}
      title="Ningún lead coincide"
      body="Prueba con otro nombre o borra la búsqueda."
    />
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SearchInput label="Buscar leads por nombre" value={search} onValueChange={changeSearch} className="w-full sm:w-80" />
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={isLoading} onChange={(event) => setIsLoading(event.target.checked)} />
          Ver estado de carga
        </label>
      </div>

      <div>
        <DataTable
          caption="Leads de ejemplo"
          columns={columns}
          rows={pageRows}
          getRowKey={(lead) => lead.id}
          isLoading={isLoading}
          emptyState={emptyState}
        />
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          total={matchingLeads.length}
          onPageChange={(nextPage) => setPageParam(String(nextPage))}
        />
      </div>

      <ConfirmDialog
        isOpen={leadToDelete !== null}
        tone="danger"
        title="¿Eliminar este lead?"
        body={`${leadToDelete?.name ?? ''} saldrá de la bandeja y de los reportes. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar lead"
        onConfirm={deleteLead}
        onClose={() => setLeadToDelete(null)}
      />
    </div>
  )
}
