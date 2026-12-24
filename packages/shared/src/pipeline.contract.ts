import { z } from 'zod'
import { objectIdSchema } from './pagination.contract.js'

export const pipelineTemplateSchema = z.enum(['rentals', 'b2b', 'generic', 'services', 'products', 'courses'])

export const stageCategorySchema = z.enum(['new', 'contacted', 'qualified', 'in_progress', 'won', 'lost'])

export const contentLanguageSchema = z.enum(['es', 'en'])

export type PipelineTemplate = z.infer<typeof pipelineTemplateSchema>
export type StageCategory = z.infer<typeof stageCategorySchema>
export type ContentLanguage = z.infer<typeof contentLanguageSchema>

export const stageSchema = z.object({
  id: objectIdSchema,
  name: z.string(),
  order: z.number().int(),
  category: stageCategorySchema,
})

export const stageListSchema = z.object({ stages: z.array(stageSchema) })

const MAX_STAGES = 20
const CLOSED_CATEGORIES = new Set(['won', 'lost'])

export const stageDraftSchema = z.object({
  id: objectIdSchema.optional(),
  name: z.string().trim().min(1).max(40),
  category: stageCategorySchema,
})

type StageDraftInput = z.infer<typeof stageDraftSchema>

function hasUniqueNames(stages: StageDraftInput[]) {
  const names = stages.map((stage) => stage.name.toLowerCase())
  return new Set(names).size === names.length
}

function startsOpen(stages: StageDraftInput[]) {
  const first = stages[0]
  return first !== undefined && !CLOSED_CATEGORIES.has(first.category)
}

export const saveStagesSchema = z.object({
  stages: z
    .array(stageDraftSchema)
    .min(1)
    .max(MAX_STAGES)
    .refine(hasUniqueNames, { params: { reason: 'duplicateStageName' } })
    .refine(startsOpen, { params: { reason: 'firstStageClosed' } }),
})

export type Stage = z.infer<typeof stageSchema>
export type StageDraft = z.infer<typeof stageDraftSchema>
export type SaveStages = z.infer<typeof saveStagesSchema>
export type StageList = z.infer<typeof stageListSchema>
