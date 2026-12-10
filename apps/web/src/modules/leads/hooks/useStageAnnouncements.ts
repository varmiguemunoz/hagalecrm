import type { Announcements } from '@dnd-kit/core'
import { useT } from '@/modules/core/lib/i18n'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'
import type { StageRow } from '@/modules/leads/types/leads.types'

export function useStageAnnouncements(rows: StageRow[]): Announcements {
  const t = useT(pipelineMessages)
  const nameOf = (key: string | number) => rows.find((row) => row.key === key)?.name || t('newStage')
  const positionOf = (key: string | number | undefined) => rows.findIndex((row) => row.key === key) + 1

  return {
    onDragStart: ({ active }) => t('stagePickedUp', { name: nameOf(active.id) }),
    onDragOver: ({ active, over }) => t('stageOverPosition', { name: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragEnd: ({ active, over }) => t('stageDropped', { name: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragCancel: ({ active }) => t('stageCancelled', { name: nameOf(active.id) }),
  }
}
