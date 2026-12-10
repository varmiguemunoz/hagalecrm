import { useId, useRef } from 'react'
import { LuEllipsis } from 'react-icons/lu'
import { cn } from '@/modules/core/lib/cn'
import type { ActionMenuItem } from '@/modules/core/types/menu.types'

interface ActionMenuProps {
  label: string
  items: ActionMenuItem[]
}

export function ActionMenu({ label, items }: ActionMenuProps) {
  const menuId = useId()
  const menuRef = useRef<HTMLDivElement>(null)

  const choose = (item: ActionMenuItem) => {
    menuRef.current?.hidePopover()
    item.onSelect()
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={menuId}
        aria-label={label}
        className="-my-1 rounded-ui p-1 text-muted transition-colors hover:bg-sunken hover:text-ink"
      >
        <LuEllipsis aria-hidden className="size-4" />
      </button>
      <div
        id={menuId}
        ref={menuRef}
        popover="auto"
        role="menu"
        aria-label={label}
        className="anchored-popover w-44 rounded-ui border border-line-strong bg-surface p-1 text-ink shadow-[0_12px_40px_var(--app-shadow-color)]"
      >
        {items.map((item) => (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            onClick={() => choose(item)}
            className={cn(
              'flex w-full items-center gap-2 rounded-ui px-3 py-2 text-left text-sm font-semibold transition-colors hover:bg-sunken',
              item.tone === 'danger' && 'text-danger',
            )}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </div>
    </>
  )
}
