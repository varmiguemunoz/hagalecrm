import { type Stage, type StageCategory, stageCategorySchema, type StageDraft } from '@hagalecrm/shared'
import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useId, useState } from 'react'
import { LuArrowDown, LuArrowUp, LuPlus, LuSave, LuTrash2 } from 'react-icons/lu'
import { controlClasses } from '@/modules/core/components/form/FieldFrame'
import { FormError } from '@/modules/core/components/form/FormError'
import { Button } from '@/modules/core/design-system/Button'
import { Skeleton } from '@/modules/core/design-system/Skeleton'
import { useT } from '@/modules/core/lib/i18n'
import { cn } from '@/modules/core/utils/cn'
import { leadsQueries } from '@/modules/leads/hooks/leads.queries'
import { useSaveStages } from '@/modules/leads/hooks/pipeline.mutations'
import { pipelineMessages } from '@/modules/leads/pipeline-messages'

interface StageRow {
  key: string
  id?: string
  name: string
  category: StageCategory
}

type Problem = 'emptyStageName' | 'duplicateStageName' | 'firstStageClosed'

const MAX_STAGES = 20
const CLOSED_CATEGORIES: StageCategory[] = ['won', 'lost']
const toRow = (stage: Stage): StageRow => ({ key: stage.id, id: stage.id, name: stage.name, category: stage.category })
const toDraft = ({ id, name, category }: StageRow): StageDraft => ({ ...(id ? { id } : {}), name: name.trim(), category })

function problemOf(rows: StageRow[]): Problem | null {
  const names = rows.map((row) => row.name.trim().toLowerCase())
  if (names.some((name) => name === '')) return 'emptyStageName'
  if (new Set(names).size !== names.length) return 'duplicateStageName'
  const first = rows[0]
  if (first && CLOSED_CATEGORIES.includes(first.category)) return 'firstStageClosed'
  return null
}

function swap(rows: StageRow[], index: number, otherIndex: number) {
  const next = [...rows]
  const [current, other] = [next[index], next[otherIndex]]
  if (!current || !other) return rows
  next[index] = other
  next[otherIndex] = current
  return next
}

export function StagesEditor({ crmId }: { crmId: string }) {
  const t = useT(pipelineMessages)
  const titleId = useId()
  const stagesQuery = useQuery(leadsQueries.stages(crmId))

  return (
    <section aria-labelledby={titleId} className="flex max-w-3xl flex-col gap-4">
      <div>
        <h2 id={titleId} className="title-display text-section-title">
          {t('stagesTitle')}
        </h2>
        <p className="mt-1 text-muted">{t('stagesDescription')}</p>
      </div>
      {stagesQuery.data ? (
        <StagesForm key={stagesQuery.dataUpdatedAt} crmId={crmId} stages={stagesQuery.data} />
      ) : (
        <Skeleton className="h-64 w-full" />
      )}
    </section>
  )
}

function StagesForm({ crmId, stages }: { crmId: string; stages: Stage[] }) {
  const t = useT(pipelineMessages)
  const saveStages = useSaveStages(crmId)
  const [rows, setRows] = useState(() => stages.map(toRow))
  const [problem, setProblem] = useState<Problem | null>(null)

  const categoryOptions = stageCategorySchema.options.map((category) => ({ value: category, label: t(category) }))
  const updateRow = (key: string, changes: Partial<StageRow>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...changes } : row)))
  const addRow = () => setRows((current) => [...current, { key: crypto.randomUUID(), name: '', category: 'in_progress' }])
  const removeRow = (key: string) => setRows((current) => current.filter((row) => row.key !== key))

  const save = (event: FormEvent) => {
    event.preventDefault()
    const found = problemOf(rows)
    setProblem(found)
    if (!found) saveStages.mutate(rows.map(toDraft))
  }

  const failure = problem ? t(problem) : saveStages.isError ? t('stagesFailed') : undefined

  return (
    <form noValidate onSubmit={save} className="flex flex-col gap-4">
      <ol className="flex flex-col divide-y divide-line rounded-ui border border-line bg-surface">
        {rows.map((row, index) => {
          const position = index + 1
          const name = row.name || t('newStage')
          return (
            <li key={row.key} className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:flex-nowrap">
              <span className="label-text w-6 shrink-0 text-center text-muted">{position}</span>
              <input
                aria-label={t('stageName', { position })}
                value={row.name}
                maxLength={40}
                placeholder={t('newStage')}
                onChange={(event) => updateRow(row.key, { name: event.target.value })}
                className={cn(controlClasses, 'h-9 min-w-0 flex-1 basis-40')}
              />
              <select
                aria-label={t('stageCategory', { position })}
                value={row.category}
                onChange={(event) => updateRow(row.key, { category: stageCategorySchema.parse(event.target.value) })}
                className={cn(controlClasses, 'h-9 w-36 shrink-0')}
              >
                {categoryOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="ml-auto flex shrink-0 gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('moveUp', { name })}
                  icon={<LuArrowUp aria-hidden />}
                  disabled={index === 0}
                  onClick={() => setRows((current) => swap(current, index, index - 1))}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('moveDown', { name })}
                  icon={<LuArrowDown aria-hidden />}
                  disabled={index === rows.length - 1}
                  onClick={() => setRows((current) => swap(current, index, index + 1))}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('removeStage', { name })}
                  icon={<LuTrash2 aria-hidden />}
                  disabled={rows.length === 1}
                  onClick={() => removeRow(row.key)}
                />
              </span>
            </li>
          )
        })}
      </ol>
      <FormError message={failure} />
      <div className="flex flex-wrap gap-3">
        <Button type="submit" icon={<LuSave aria-hidden />} isLoading={saveStages.isPending}>
          {t('saveStages')}
        </Button>
        <Button variant="secondary" icon={<LuPlus aria-hidden />} disabled={rows.length >= MAX_STAGES} onClick={addRow}>
          {t('addStage')}
        </Button>
      </div>
    </form>
  )
}
