import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function LoadingCards({ cardCount }: { cardCount: number }) {
  return Array.from({ length: cardCount }, (_, index) => (
    <li key={index} className="flex flex-col gap-3 p-4">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-3/4" />
    </li>
  ))
}
