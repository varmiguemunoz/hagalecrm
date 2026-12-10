import { type ToggleEvent, useId, useRef, useState } from 'react'
import { LuChevronsUpDown } from 'react-icons/lu'
import { useT } from '@/modules/core/lib/i18n'
import { WorkspaceSwitcherPanel } from '@/modules/workspaces/components/WorkspaceSwitcherPanel'
import { useCurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'
import { workspacesMessages } from '@/modules/workspaces/messages'

export function WorkspaceSwitcher() {
  const t = useT(workspacesMessages)
  const workspace = useCurrentWorkspace()
  const panelId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)

  const trackOpenState = (event: ToggleEvent<HTMLDivElement>) => setIsOpen(event.newState === 'open')
  const closePanel = () => panelRef.current?.hidePopover()

  return (
    <>
      <button
        type="button"
        popoverTarget={panelId}
        className="flex w-full items-center gap-3 rounded-ui border border-rail-raised px-3 py-2 text-left transition-colors hover:bg-rail-raised"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="label-text text-rail-muted">{t(workspace.kind)}</span>
          <span className="truncate text-sm font-semibold">{workspace.name}</span>
        </span>
        <span className="sr-only">{t('switchWorkspace')}</span>
        <LuChevronsUpDown aria-hidden className="size-4 shrink-0 text-rail-muted" />
      </button>

      <div
        id={panelId}
        ref={panelRef}
        popover="auto"
        onToggle={trackOpenState}
        aria-label={t('switchWorkspace')}
        className="anchored-popover max-h-[min(30rem,70dvh)] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-ui border border-line-strong bg-surface p-2 text-ink"
      >
        {isOpen && <WorkspaceSwitcherPanel onPick={closePanel} />}
      </div>
    </>
  )
}
