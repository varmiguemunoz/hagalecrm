import type { KeyboardCoordinateGetter } from '@dnd-kit/core'

const HORIZONTAL_STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
const COLUMN_PADDING = 12

export const columnKeyboardCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
  const direction = HORIZONTAL_STEPS[event.code]
  const { collisionRect, droppableRects, droppableContainers } = context
  if (!direction || !collisionRect) return undefined

  const columns = droppableContainers
    .getEnabled()
    .filter((container) => container.data.current?.kind === 'stage')
    .map((container) => droppableRects.get(container.id))
    .filter((rect) => rect !== undefined)
    .sort((first, second) => first.left - second.left)
  const isAhead = (left: number) => (direction > 0 ? left > collisionRect.left + 1 : left < collisionRect.left - 1)
  const candidates = columns.filter((rect) => isAhead(rect.left))
  const target = direction > 0 ? candidates[0] : candidates.at(-1)
  if (!target) return undefined

  event.preventDefault()
  return { x: target.left + COLUMN_PADDING, y: Math.max(target.top + COLUMN_PADDING, collisionRect.top) }
}
