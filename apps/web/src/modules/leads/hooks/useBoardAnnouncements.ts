import type { Announcements } from '@dnd-kit/core'
import { useT } from '@/modules/core/lib/i18n'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import type { DragData } from '@/modules/leads/types/leads.types'
import { leadOf, stageOf, DISCARD_ZONE } from '@/modules/leads/lib/board'

export function useBoardAnnouncements(): Announcements {
  const t = useT(pipelineMessages)
  const nameOf = (data: { current?: DragData }) => leadOf(data)?.name ?? ''

  return {
    onDragStart: ({ active }) => t('pickedUp', { name: nameOf(active.data) }),
    onDragOver: ({ active, over }) => {
      if (over?.id === DISCARD_ZONE) return t('overDiscard', { name: nameOf(active.data) })
      const stage = stageOf(over?.data)
      return stage ? t('overStage', { name: nameOf(active.data), stage: stage.name }) : undefined
    },
    onDragEnd: ({ active, over }) => {
      const stage = stageOf(over?.data)
      if (stage) return t('droppedStage', { name: nameOf(active.data), stage: stage.name })
      return over?.id === DISCARD_ZONE
        ? t('overDiscard', { name: nameOf(active.data) })
        : t('droppedNowhere', { name: nameOf(active.data) })
    },
    onDragCancel: ({ active }) => t('cancelled', { name: nameOf(active.data) }),
  }
}
