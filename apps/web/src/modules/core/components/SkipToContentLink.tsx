import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function SkipToContentLink() {
  const t = useT(coreMessages)

  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-ui bg-accent px-4 py-2 text-accent-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {t('skipToContent')}
    </a>
  )
}
