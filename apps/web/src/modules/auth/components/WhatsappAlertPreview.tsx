import { authMessages } from '@/modules/auth/messages'
import { useT } from '@/modules/core/lib/i18n'

const SAMPLE_NAME = 'Laura Gómez'
const SAMPLE_PHONE = '+573000000000'

export function WhatsappAlertPreview() {
  const t = useT(authMessages)
  const details = [
    { label: t('previewName'), value: SAMPLE_NAME },
    { label: t('previewPhone'), value: SAMPLE_PHONE },
    { label: t('previewMessage'), value: t('previewMessageSample') },
  ]

  return (
    <figure className="flex flex-col gap-2">
      <div className="rounded-ui border border-line bg-sunken px-4 py-3 text-sm leading-relaxed">
        <p className="font-semibold">{t('previewTitle')}</p>
        <dl className="mt-2">
          {details.map(({ label, value }) => (
            <div key={label} className="flex flex-wrap gap-x-1">
              <dt className="font-semibold">{label}:</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-muted">{t('previewCallNow')}</p>
      </div>
      <figcaption className="text-xs text-muted">{t('previewCaption')}</figcaption>
    </figure>
  )
}
