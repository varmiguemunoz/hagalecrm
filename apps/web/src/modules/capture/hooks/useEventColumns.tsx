import type { IntakeEvent, IntakeStatus } from '@hagalecrm/shared'
import { Link } from 'react-router'
import { captureMessages } from '@/modules/capture/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatDateTime } from '@/modules/core/lib/format'
import { leadPath } from '@/modules/leads'
import type { Column } from '@/modules/core/types/table.types'
import type { BadgeTone } from '@/modules/core/types/design-system.types'
import { KNOWN_ERRORS } from '@/modules/capture/lib/intake-errors'

export const STATUS_TONES: Record<IntakeStatus, BadgeTone> = { created: 'success', duplicate: 'warning', error: 'danger' }

export function useEventColumns(crmId: string): Column<IntakeEvent>[] {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const errorText = (error: string | null) => KNOWN_ERRORS.find((known) => known === error)

  return [
    {
      key: 'received',
      header: t('columnReceived'),
      cell: (event) => <span className="whitespace-nowrap">{formatDateTime(event.receivedAt, locale)}</span>,
    },
    { key: 'result', header: t('columnResult'), cell: (event) => <Badge tone={STATUS_TONES[event.status]}>{t(event.status)}</Badge> },
    {
      key: 'detail',
      header: t('columnDetail'),
      cell: (event) => {
        const known = errorText(event.error)
        return (
          <div className="flex flex-col gap-1">
            {event.leadId && (
              <Link to={leadPath(crmId, event.leadId)} className="font-semibold underline-offset-4 hover:underline">
                {t('viewLead')}
              </Link>
            )}
            {event.error && <span className="text-danger">{known ? t(known) : event.error}</span>}
            <details className="text-sm text-muted">
              <summary className="cursor-pointer select-none">{t('viewPayload')}</summary>
              <pre className="mt-2 max-w-xl overflow-x-auto rounded-ui bg-sunken p-3 font-mono text-xs whitespace-pre-wrap break-all text-ink">
                {event.payload}
              </pre>
            </details>
          </div>
        )
      },
    },
  ]
}
