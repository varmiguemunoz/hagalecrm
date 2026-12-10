import type { SavedCrmAgreement } from '@hagalecrm/shared'
import { agencyCrmsMessages } from '@/modules/agency-crms/messages'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'

export function useEstimateText({ estimatedLeadsMin: min, estimatedLeadsMax: max }: SavedCrmAgreement) {
  const t = useT(agencyCrmsMessages)
  const { locale } = useLocale()
  const format = (value: number) => formatNumber(value, locale)

  if (min !== null && max !== null) return t('estimateRange', { min: format(min), max: format(max) })
  if (min !== null) return t('estimateFrom', { min: format(min) })
  if (max !== null) return t('estimateUpTo', { max: format(max) })
  return t('noEstimate')
}
