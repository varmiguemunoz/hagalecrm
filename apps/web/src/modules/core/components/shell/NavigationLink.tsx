import { NavLink } from 'react-router'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { cn } from '@/modules/core/utils/cn'

const activeClasses = 'bg-rail-raised font-semibold text-rail-ink'
const idleClasses = 'text-rail-muted hover:bg-rail-raised/60 hover:text-rail-ink'

export function NavigationLink({ item, onClick }: { item: NavigationItem; onClick?: () => void }) {
  return (
    <NavLink
      to={item.path}
      end={item.matchExactPath}
      onClick={onClick}
      className={({ isActive }) =>
        cn('flex h-10 items-center gap-3 rounded-ui px-3 text-sm transition-colors', isActive ? activeClasses : idleClasses)
      }
    >
      <span aria-hidden className="text-lg">
        {item.icon}
      </span>
      {item.label}
    </NavLink>
  )
}
