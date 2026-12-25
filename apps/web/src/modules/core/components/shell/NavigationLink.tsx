import { NavLink } from 'react-router'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { cn } from '@/modules/core/lib/cn'

const ACTIVE_CLASSES = 'bg-rail-raised font-semibold text-rail-ink'
const IDLE_CLASSES = 'text-rail-muted hover:bg-rail-raised/60 hover:text-rail-ink'

export function NavigationLink({ item, onClick }: { item: NavigationItem; onClick?: () => void }) {
  return (
    <NavLink
      to={item.path}
      end={item.matchExactPath}
      onClick={onClick}
      className={({ isActive }) =>
        cn('flex h-11 items-center gap-3 rounded-ui px-3 text-sm transition-colors lg:h-10', isActive ? ACTIVE_CLASSES : IDLE_CLASSES)
      }
    >
      <span aria-hidden className="text-lg">
        {item.icon}
      </span>
      {item.label}
    </NavLink>
  )
}
