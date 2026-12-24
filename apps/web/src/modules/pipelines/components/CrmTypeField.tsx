import { type CrmType, crmTypeSchema } from '@hagalecrm/shared'
import { OptionSelect } from '@/modules/core/components/form/OptionSelect'
import { useT } from '@/modules/core/lib/i18n'
import { pipelinesMessages } from '@/modules/pipelines/messages'

interface CrmTypeFieldProps {
  value: CrmType
  onChange: (crmType: CrmType) => void
  error?: string
}

export function CrmTypeField({ value, onChange, error }: CrmTypeFieldProps) {
  const t = useT(pipelinesMessages)
  const options = crmTypeSchema.options.map((crmType) => ({
    value: crmType,
    title: t(`${crmType}Type`),
    description: t(`${crmType}TypeBody`),
  }))

  return (
    <OptionSelect label={t('crmTypeLegend')} hint={t('crmTypeHint')} options={options} value={value} onChange={onChange} error={error} />
  )
}
