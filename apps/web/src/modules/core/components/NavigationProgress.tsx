import { useNavigation } from 'react-router'

export function NavigationProgress() {
  const isNavigating = useNavigation().state !== 'idle'

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden">
      {isNavigating && <div className="h-full w-1/3 animate-[progress_1s_ease-in-out_infinite] bg-accent" />}
    </div>
  )
}
