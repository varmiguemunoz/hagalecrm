import { useState } from 'react'
import { LuBookOpen } from 'react-icons/lu'
import { CsvGuideDrawer } from '@/modules/capture/components/CsvGuideDrawer'
import { captureMessages } from '@/modules/capture/messages'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'

export function CsvGuideButton() {
  const t = useT(captureMessages)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button variant="ghost" icon={<LuBookOpen aria-hidden />} onClick={() => setIsOpen(true)}>
        {t('csvGuide')}
      </Button>
      <CsvGuideDrawer isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  )
}
