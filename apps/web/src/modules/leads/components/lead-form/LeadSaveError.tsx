import { LuArrowRight, LuTriangleAlert } from 'react-icons/lu'
import { Link } from 'react-router'
import { FormError } from '@/modules/core/components/form/FormError'
import { readApiErrorReason, readExistingLeadId } from '@/modules/core/lib/api-error'
import { useT } from '@/modules/core/lib/i18n'
import { leadPath } from '@/modules/leads/lib/lead-paths'
import { leadsMessages } from '@/modules/leads/messages'

interface LeadSaveErrorProps {
  crmId: string
  error: unknown
  onOpenExisting: () => void
}

export function LeadSaveError({ crmId, error, onOpenExisting }: LeadSaveErrorProps) {
  const t = useT(leadsMessages)
  if (!error) return null

  const reason = readApiErrorReason(error)
  const existingLeadId = readExistingLeadId(error)

  if (reason === 'duplicate_lead' && existingLeadId) {
    return (
      <div role="alert" className="flex items-start gap-2 rounded-ui bg-warning-soft px-3 py-2 text-sm text-warning">
        <LuTriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        <span className="flex flex-col gap-1">
          {t('duplicateLead')}
          <Link
            to={leadPath(crmId, existingLeadId)}
            onClick={onOpenExisting}
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-4"
          >
            {t('openExisting')}
            <LuArrowRight aria-hidden className="size-4" />
          </Link>
        </span>
      </div>
    )
  }

  return <FormError message={reason === 'unknown_owner' ? t('unknownOwner') : t('saveFailed')} />
}
