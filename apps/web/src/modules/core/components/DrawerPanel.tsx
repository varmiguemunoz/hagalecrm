import type { ReactNode } from 'react'
import { LuX } from 'react-icons/lu'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

interface DrawerPanelProps {
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

export function DrawerPanel({ title, onClose, children, footer }: DrawerPanelProps) {
  const t = useT(coreMessages)

  return (
    <div className="safe-area-block flex h-full flex-col border-l border-line bg-surface">
      <header className="flex items-center justify-between gap-4 border-b border-line px-6 py-4">
        <h2 className="title-display text-section-title">{title}</h2>
        <Button variant="ghost" size="sm" aria-label={t('close')} icon={<LuX aria-hidden />} onClick={onClose} />
      </header>
      <div tabIndex={0} role="region" aria-label={title} className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
        {children}
      </div>
      {footer && <footer className="flex flex-wrap gap-3 border-t border-line px-6 py-4">{footer}</footer>}
    </div>
  )
}
