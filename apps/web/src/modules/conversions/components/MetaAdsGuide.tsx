import { conversionsMessages } from '@/modules/conversions/messages'
import { useT } from '@/modules/core/lib/i18n'

export function MetaAdsGuide() {
  const t = useT(conversionsMessages)

  return (
    <details className="max-w-xl text-sm">
      <summary className="cursor-pointer font-semibold">{t('guideTitle')}</summary>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-5 text-muted">
        <li>{t('guideToken')}</li>
        <li>{t('guideForm')}</li>
        <li>{t('guideSend')}</li>
      </ol>
    </details>
  )
}
