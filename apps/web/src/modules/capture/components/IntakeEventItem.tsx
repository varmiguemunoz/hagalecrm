import type { IntakeEvent } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { KNOWN_ERRORS } from '@/modules/capture/lib/intake-errors'
import { STATUS_TONES } from '@/modules/capture/lib/intake-events'
import { captureMessages } from '@/modules/capture/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { formatDateTime } from '@/modules/core/lib/format'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { leadPath } from '@/modules/leads'

interface IntakeEventItemProps {
  crmId: string
  event: IntakeEvent
  onNavigate: () => void
}

export function IntakeEventItem({ crmId, event, onNavigate }: IntakeEventItemProps) {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const knownError = KNOWN_ERRORS.find((known) => known === event.error)

  return (
    <li className="flex flex-col gap-1.5 px-5 py-3 text-sm">
      <div className="flex items-center justify-between gap-3">
        <Badge tone={STATUS_TONES[event.status]}>{t(event.status)}</Badge>
        <time dateTime={event.receivedAt} className="numeric text-xs text-muted">
          {formatDateTime(event.receivedAt, locale)}
        </time>
      </div>
      {event.leadId && (
        <Link
          to={leadPath(crmId, event.leadId)}
          onClick={onNavigate}
          className="self-start font-semibold underline-offset-4 hover:underline"
        >
          {t('viewLead')}
        </Link>
      )}
      {event.error && <p className="text-danger">{knownError ? t(knownError) : event.error}</p>}
      <details className="text-muted">
        <summary className="cursor-pointer select-none">{t('viewPayload')}</summary>
        <pre className="mt-2 overflow-x-auto rounded-ui bg-sunken p-3 font-mono text-xs break-all whitespace-pre-wrap text-ink">
          {event.payload}
        </pre>
      </details>
    </li>
  )
}
