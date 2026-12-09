import { useDroppable } from '@dnd-kit/core'
import { LuArchiveX } from 'react-icons/lu'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/lib/cn'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import { DISCARD_ZONE } from '@/modules/leads/lib/board'

export function DiscardZone({ isVisible }: { isVisible: boolean }) {
  const t = useT(pipelineMessages)
  const { setNodeRef, isOver } = useDroppable({ id: DISCARD_ZONE, data: { kind: 'discard' } })

  return (
    <div
      ref={setNodeRef}
      aria-hidden={!isVisible}
      className={cn(
        'fixed bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-full border-2 border-dashed px-6 py-3 font-semibold transition-opacity',
        isOver ? 'border-danger bg-danger-soft text-danger' : 'border-line-strong bg-surface text-muted',
        isVisible ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <LuArchiveX aria-hidden className="size-5" />
      {t('discardZone')}
    </div>
  )
}
