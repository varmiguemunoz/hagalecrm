import { LuCheck } from 'react-icons/lu'
import { Link } from 'react-router'
import { Badge } from '@/modules/core/design-system/Badge'
import { useT } from '@/modules/core/lib/i18n'
import { workspacesMessages } from '@/modules/workspaces/messages'

interface WorkspaceOptionProps {
  to: string
  name: string
  isCurrent: boolean
  isInactive?: boolean
  onPick: () => void
}

export function WorkspaceOption({ to, name, isCurrent, isInactive = false, onPick }: WorkspaceOptionProps) {
  const t = useT(workspacesMessages)

  return (
    <li>
      <Link
        to={to}
        onClick={onPick}
        aria-current={isCurrent ? 'page' : undefined}
        className="flex min-h-9 items-center gap-2 rounded-ui px-2 py-1.5 text-sm hover:bg-sunken aria-[current=page]:bg-sunken aria-[current=page]:font-semibold"
      >
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {isInactive && <Badge>{t('inactive')}</Badge>}
        {isCurrent && <LuCheck aria-hidden className="size-4 shrink-0" />}
      </Link>
    </li>
  )
}
