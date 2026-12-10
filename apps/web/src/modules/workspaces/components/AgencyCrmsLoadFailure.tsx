import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'
import { workspacesMessages } from '@/modules/workspaces/messages'

export function AgencyCrmsLoadFailure({ onRetry }: { onRetry: () => void }) {
  const t = useT(workspacesMessages)
  const tCore = useT(coreMessages)

  return (
    <li className="flex items-center justify-between gap-2 py-1 pl-2">
      <span className="text-sm text-muted">{t('clientCrmsError')}</span>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        {tCore('retry')}
      </Button>
    </li>
  )
}
