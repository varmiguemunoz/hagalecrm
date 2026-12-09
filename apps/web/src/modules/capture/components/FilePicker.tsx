import { type ChangeEvent, useId } from 'react'
import { LuFileUp } from 'react-icons/lu'
import { CsvGuideButton } from '@/modules/capture/components/CsvGuideButton'
import { captureMessages } from '@/modules/capture/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { useT } from '@/modules/core/lib/i18n'

export function FilePicker({ onFile, error }: { onFile: (event: ChangeEvent<HTMLInputElement>) => void; error?: string }) {
  const t = useT(captureMessages)
  const inputId = useId()
  const hintId = useId()

  return (
    <div className="flex max-w-xl flex-col gap-3">
      <label
        htmlFor={inputId}
        className="flex cursor-pointer flex-col items-center gap-3 rounded-ui border-2 border-dashed border-line-strong bg-surface px-6 py-10 text-center hover:border-ink"
      >
        <LuFileUp aria-hidden className="size-8 text-muted" />
        <span className="font-semibold">{t('chooseFile')}</span>
        <span id={hintId} className="text-sm text-muted">
          {t('chooseFileHint')}
        </span>
      </label>
      <input id={inputId} type="file" accept=".csv,text/csv" aria-describedby={hintId} onChange={onFile} className="sr-only" />
      <FormError message={error} />
      <div>
        <CsvGuideButton />
      </div>
    </div>
  )
}
