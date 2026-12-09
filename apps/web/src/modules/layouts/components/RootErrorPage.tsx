import { RouteError } from '@/modules/core/components/RouteError'

export function RootErrorPage() {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <RouteError />
    </div>
  )
}
