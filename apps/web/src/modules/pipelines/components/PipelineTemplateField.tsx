import type { PipelineTemplate } from '@hagalecrm/shared'
import { useId } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { LuCircleAlert } from 'react-icons/lu'
import { useT } from '@/modules/core/lib/i18n'
import { pipelinesMessages } from '@/modules/pipelines/messages'

const TEMPLATES: PipelineTemplate[] = ['b2b', 'services', 'products', 'courses', 'rentals', 'generic']

interface PipelineTemplateFieldProps {
  registration: UseFormRegisterReturn
  error?: string
}

export function PipelineTemplateField({ registration, error }: PipelineTemplateFieldProps) {
  const t = useT(pipelinesMessages)
  const hintId = useId()
  const errorId = useId()

  return (
    <fieldset aria-describedby={error ? `${hintId} ${errorId}` : hintId} className="flex flex-col gap-2">
      <legend className="text-sm font-semibold">{t('templateLegend')}</legend>
      <p id={hintId} className="text-sm text-muted">
        {t('templateHint')}
      </p>
      <div className="mt-1 flex flex-col divide-y divide-line rounded-ui border border-line-strong">
        {TEMPLATES.map((template) => (
          <label
            key={template}
            className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-surface has-checked:bg-surface"
          >
            <input type="radio" value={template} className="mt-1 size-4 shrink-0" {...registration} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-semibold">{t(`${template}Name`)}</span>
              <span className="text-sm text-muted">{t(`${template}Stages`)}</span>
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-danger">
          <LuCircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </fieldset>
  )
}
