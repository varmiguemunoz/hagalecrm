import { z } from 'zod'
import { isoDateSchema } from './date.contract.js'
import { cursorQuerySchema, cursorPageSchema, objectIdSchema, pageQuerySchema, pageSchema } from './pagination.contract.js'

export const loggedActivityTypeSchema = z.enum(['note', 'comment', 'call', 'meeting'])
export const manualActivityTypeSchema = z.enum([...loggedActivityTypeSchema.options, 'task'])
export const activityTypeSchema = z.enum([...manualActivityTypeSchema.options, 'event'])

export const leadEventSchema = z.enum([
  'lead_created',
  'stage_changed',
  'owner_changed',
  'lead_discarded',
  'lead_restored',
  'duplicate_received',
])

const title = z.string().trim().min(1).max(120)
const body = z.string().trim().min(1).max(5000)

const optionalText = (schema: z.ZodString) =>
  z
    .string()
    .trim()
    .nullable()
    .transform((text) => (text ? text : null))
    .pipe(schema.nullable())

export const logActivitySchema = z.object({
  type: loggedActivityTypeSchema,
  title: optionalText(z.string().max(120)),
  body,
})

export const createTaskSchema = z.object({
  type: z.literal('task'),
  title,
  body: optionalText(z.string().max(5000)),
  dueAt: isoDateSchema,
  assigneeId: z.string().min(1).nullable(),
})

export const createActivitySchema = z.discriminatedUnion('type', [logActivitySchema, createTaskSchema])

export const updateActivitySchema = z.object({
  title: optionalText(z.string().max(120)).optional(),
  body: optionalText(z.string().max(5000)).optional(),
  dueAt: isoDateSchema.optional(),
  assigneeId: z.string().min(1).nullable().optional(),
  completed: z.boolean().optional(),
})

export const activitySchema = z.object({
  id: objectIdSchema,
  crmId: objectIdSchema,
  leadId: objectIdSchema,
  leadName: z.string().nullable(),
  type: activityTypeSchema,
  event: leadEventSchema.nullable(),
  title: z.string().nullable(),
  body: z.string().nullable(),
  data: z.record(z.string(), z.string().nullable()),
  dueAt: isoDateSchema.nullable(),
  assigneeId: z.string().nullable(),
  assigneeName: z.string().nullable(),
  completedAt: isoDateSchema.nullable(),
  actorId: z.string(),
  actorName: z.string().nullable(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema,
})

export const activityTimelineQuerySchema = cursorQuerySchema

const MAX_TIMELINE_LEADS = 100

export const leadsTimelineQuerySchema = cursorQuerySchema.extend({
  leadIds: z
    .string()
    .transform((text) => text.split(',').filter(Boolean))
    .pipe(z.array(objectIdSchema).min(1).max(MAX_TIMELINE_LEADS)),
})

export const activityTimelineSchema = cursorPageSchema(activitySchema)

export const taskStatusSchema = z.enum(['pending', 'completed'])

export const myTasksQuerySchema = pageQuerySchema.extend({ status: taskStatusSchema.default('pending') })

export const taskPageSchema = pageSchema(activitySchema)

export type ActivityType = z.infer<typeof activityTypeSchema>
export type LoggedActivityType = z.infer<typeof loggedActivityTypeSchema>
export type ManualActivityType = z.infer<typeof manualActivityTypeSchema>
export type LeadEvent = z.infer<typeof leadEventSchema>
export type CreateActivity = z.infer<typeof createActivitySchema>
export type CreateActivityInput = z.input<typeof createActivitySchema>
export type UpdateActivity = z.infer<typeof updateActivitySchema>
export type Activity = z.infer<typeof activitySchema>
export type ActivityTimelineQuery = z.infer<typeof activityTimelineQuerySchema>
export type LeadsTimelineQuery = z.infer<typeof leadsTimelineQuerySchema>
export type ActivityTimeline = z.infer<typeof activityTimelineSchema>
export type TaskStatus = z.infer<typeof taskStatusSchema>
export type MyTasksQuery = z.infer<typeof myTasksQuerySchema>
export type TaskPage = z.infer<typeof taskPageSchema>
