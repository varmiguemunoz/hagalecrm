import type { FormEvent, ReactNode } from 'react'
import { LuCheck } from 'react-icons/lu'
import { Drawer } from '@/modules/core/components/Drawer'
import { DrawerPanel } from '@/modules/core/components/DrawerPanel'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

interface FiltersDrawerProps {
  isOpen: boolean
  onClose: () => void
  onApply: () => void
  onClear: () => void
  children: ReactNode
}

export function FiltersDrawer({ isOpen, onClose, onApply, onClear, children }: FiltersDrawerProps) {
  const t = useT(coreMessages)
  const apply = (event: FormEvent) => {
    event.preventDefault()
    onApply()
  }

  return (
    <Drawer isOpen={isOpen} onClose={onClose} label={t('filters')}>
      <form noValidate onSubmit={apply} className="h-full">
        <DrawerPanel
          title={t('filters')}
          onClose={onClose}
          footer={
            <>
              <Button type="submit" icon={<LuCheck aria-hidden />}>
                {t('applyFilters')}
              </Button>
              <Button variant="ghost" onClick={onClear}>
                {t('clearFilters')}
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-5">{children}</div>
        </DrawerPanel>
      </form>
    </Drawer>
  )
}
