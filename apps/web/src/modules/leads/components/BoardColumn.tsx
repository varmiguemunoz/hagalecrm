import type { BoardColumn as BoardColumnData, Stage } from '@hagalecrm/shared'
import { useDroppable } from '@dnd-kit/core'
import { useId } from 'react'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { formatNumber } from '@/modules/core/utils/format'
import { DraggableLeadCard } from '@/modules/leads/components/LeadCard'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface BoardColumnProps {
  crmId: string
  stage: Stage
  column: BoardColumnData | undefined
  ownerName: (userId: string | null) => string | null
}

export function BoardColumn({ crmId, stage, column, ownerName }: BoardColumnProps) {
  const t = useT(pipelineMessages)
  const { locale } = useLocale()
  const titleId = useId()
  const { setNodeRef, isOver } = useDroppable({ id: stage.id, data: { kind: 'stage', stage } })
  const leads = column?.leads ?? []
  const total = column?.total ?? 0

  return (
    <section
      ref={setNodeRef}
      aria-labelledby={titleId}
      className={cn(
        'flex w-72 shrink-0 flex-col rounded-ui border bg-sunken/60 transition-colors',
        isOver ? 'border-accent bg-accent/10' : 'border-line',
      )}
    >
      <header className="flex items-baseline justify-between gap-2 px-3 pt-3 pb-2">
        <h2 id={titleId} className="truncate font-semibold">
          {stage.name}
        </h2>
        <span className="label-text shrink-0 text-muted">{t('columnCount', { count: formatNumber(total, locale) })}</span>
      </header>
      <ul className="flex max-h-[calc(100dvh-17rem)] min-h-24 flex-col gap-2 overflow-y-auto px-2 pb-2">
        {leads.map((lead) => (
          <li key={lead.id}>
            <DraggableLeadCard crmId={crmId} lead={lead} ownerName={ownerName(lead.ownerId)} />
          </li>
        ))}
        {leads.length === 0 && <li className="px-1 py-3 text-sm text-muted">{t('emptyColumn')}</li>}
      </ul>
      {total > leads.length && (
        <p className="border-t border-line px-3 py-2 text-xs text-muted">
          {t('showingFirst', { shown: formatNumber(leads.length, locale), total: formatNumber(total, locale) })}
        </p>
      )}
    </section>
  )
}

export function BoardColumnSkeleton() {
  return <div aria-hidden className="skeleton h-80 w-72 shrink-0 rounded-ui" />
}
