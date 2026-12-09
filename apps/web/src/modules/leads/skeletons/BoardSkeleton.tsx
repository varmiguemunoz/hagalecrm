import { BoardColumnSkeleton } from '@/modules/leads/skeletons/BoardColumnSkeleton'

const SKELETON_COLUMNS = 4

export function BoardSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: SKELETON_COLUMNS }, (_, index) => (
        <BoardColumnSkeleton key={index} />
      ))}
    </div>
  )
}
