import { Skeleton } from '@/modules/core/design-system/Skeleton'

export function LoadingRows({ columnCount, rowCount }: { columnCount: number; rowCount: number }) {
  return Array.from({ length: rowCount }, (_, rowIndex) => (
    <tr key={rowIndex} className="border-b border-line last:border-0">
      {Array.from({ length: columnCount }, (_, cellIndex) => (
        <td key={cellIndex} className="px-4 py-3.5">
          <Skeleton className="h-4 w-3/4" />
        </td>
      ))}
    </tr>
  ))
}
