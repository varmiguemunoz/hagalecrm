import { type ChangeEvent, useState } from 'react'
import { LuArrowLeft, LuUpload } from 'react-icons/lu'
import { Link } from 'react-router'
import { ColumnMappingStep } from '@/modules/capture/components/ColumnMappingStep'
import { ImportResult } from '@/modules/capture/components/ImportResult'
import { useLeadImport } from '@/modules/capture/hooks/capture.mutations'
import { leadCapturePath } from '@/modules/capture/lib/capture-paths'
import { buildImportRows, guessTargets, MAX_IMPORT_ROWS } from '@/modules/capture/lib/column-mapping'
import { parseCsv } from '@/modules/capture/lib/csv'
import { captureMessages } from '@/modules/capture/messages'
import { FormError } from '@/modules/core/components/form/FormError'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { leadsPath } from '@/modules/leads'
import { useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import type { ColumnTarget, LoadedFile } from '@/modules/capture/types/capture.types'
import { ImportSteps } from '@/modules/capture/components/ImportSteps'
import { FilePicker } from '@/modules/capture/components/FilePicker'

export function ImportLeadsPage() {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const crm = useCurrentWorkspace()
  const importer = useLeadImport(crm.id)
  const [file, setFile] = useState<LoadedFile | null>(null)
  const [targets, setTargets] = useState<ColumnTarget[]>([])
  const [fileError, setFileError] = useState<string>()
  const { state } = importer
  const hasContactColumn = targets.includes('phone') || targets.includes('email')

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0]
    event.target.value = ''
    if (!selected) return
    try {
      const table = parseCsv(await selected.text())
      if (table.rows.length === 0) return setFileError(t('fileEmpty'))
      if (table.rows.length > MAX_IMPORT_ROWS) {
        return setFileError(t('fileTooBig', { count: formatNumber(table.rows.length, locale), max: formatNumber(MAX_IMPORT_ROWS, locale) }))
      }
      setFileError(undefined)
      setFile({ name: selected.name, table })
      setTargets(guessTargets(table.headers))
    } catch {
      setFileError(t('fileUnreadable'))
    }
  }

  const startOver = () => {
    importer.reset()
    setFile(null)
  }

  const runImport = () => {
    if (file) void importer.start(buildImportRows(file.table.headers, targets, file.table.rows))
  }

  const changeTarget = (column: number, target: ColumnTarget) =>
    setTargets((current) => current.map((value, index) => (index === column ? target : value)))

  const step = state.phase !== 'idle' ? 2 : file ? 1 : 0

  return (
    <>
      <Link to={leadCapturePath(crm.id)} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <LuArrowLeft aria-hidden className="size-4" />
        {t('backToSettings')}
      </Link>
      <PageHeader title={t('wizardTitle')} description={t('wizardDescription')} />
      <ImportSteps current={step} />

      {step === 0 && <FilePicker onFile={readFile} error={fileError} />}

      {step === 1 && file && (
        <div className="flex flex-col gap-4">
          <p className="font-semibold">{t('rowsFound', { count: formatNumber(file.table.rows.length, locale), name: file.name })}</p>
          <ColumnMappingStep table={file.table} targets={targets} onTargetChange={changeTarget} />
          <FormError message={hasContactColumn ? undefined : t('needsContact')} />
          <div className="flex flex-wrap gap-3">
            <Button icon={<LuUpload aria-hidden />} disabled={!hasContactColumn} onClick={runImport}>
              {t('importRows', { count: formatNumber(file.table.rows.length, locale) })}
            </Button>
            <Button variant="ghost" onClick={startOver}>
              {t('chooseOther')}
            </Button>
          </div>
        </div>
      )}

      {state.phase === 'running' && (
        <div className="flex max-w-xl flex-col gap-2" role="status">
          <span className="font-semibold">
            {t('importing', { done: formatNumber(state.done, locale), total: formatNumber(state.total, locale) })}
          </span>
          <progress value={state.done} max={state.total} className="h-2 w-full accent-accent" />
        </div>
      )}

      {(state.phase === 'finished' || state.phase === 'failed') && (
        <div className="flex flex-col gap-6">
          {state.phase === 'failed' && <FormError message={t('importFailed', { row: state.failedAtRow + 1 })} />}
          <ImportResult results={state.results} />
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={leadsPath(crm.id)}>{t('goToLeads')}</ButtonLink>
            <Button variant="secondary" onClick={startOver}>
              {t('importAnother')}
            </Button>
          </div>
        </div>
      )}
    </>
  )
}
