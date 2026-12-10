import { Spinner } from '@/modules/core/design-system/Spinner'
import { appConfig } from '@/modules/core/lib/app-config'

export function BootScreen() {
  return (
    <div className="grid min-h-dvh place-items-center bg-paper">
      <div className="flex items-center gap-3">
        <Spinner label={appConfig.name} className="text-accent" />
        <span className="title-display text-section-title">{appConfig.name}</span>
      </div>
    </div>
  )
}
