import { Link } from 'react-router'
import { appConfig } from '@/modules/core/lib/app-config'

interface AppNameProps {
  onClick?: () => void
  isCompact?: boolean
}

export function AppName({ onClick, isCompact = false }: AppNameProps) {
  return (
    <Link to="/" onClick={onClick} className="flex shrink-0 items-center gap-3 rounded-ui px-2 py-1">
      <img src="/logo-mark.webp" alt="" width={22} height={28} className="h-7 w-auto" />
      <span className={isCompact ? 'sr-only' : 'title-display text-section-title'}>{appConfig.name}</span>
    </Link>
  )
}
