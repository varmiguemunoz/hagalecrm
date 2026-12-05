import { LuCopy } from 'react-icons/lu'
import { toast } from 'sonner'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const t = useT(coreMessages)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(t('copied'))
    } catch {
      toast.error(t('copyFailed'))
    }
  }

  return (
    <Button variant="secondary" size="sm" icon={<LuCopy aria-hidden />} onClick={copy}>
      {label ?? t('copy')}
    </Button>
  )
}
