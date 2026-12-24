import type { Announcements } from '@dnd-kit/core'
import type { DashboardBlock } from '@hagalecrm/shared'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardsMessages } from '@/modules/dashboards/messages'

export function useBlockAnnouncements(blocks: DashboardBlock[]): Announcements {
  const t = useT(dashboardsMessages)
  const nameOf = (id: string | number) => {
    const block = blocks.find((candidate) => candidate.id === id)
    return block ? t(`block_${block.kind}`) : ''
  }
  const positionOf = (id: string | number | undefined) => blocks.findIndex((block) => block.id === id) + 1

  return {
    onDragStart: ({ active }) => t('blockPickedUp', { block: nameOf(active.id) }),
    onDragOver: ({ active, over }) => t('blockOverPosition', { block: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragEnd: ({ active, over }) => t('blockDropped', { block: nameOf(active.id), position: positionOf(over?.id ?? active.id) }),
    onDragCancel: ({ active }) => t('blockCancelled', { block: nameOf(active.id) }),
  }
}
