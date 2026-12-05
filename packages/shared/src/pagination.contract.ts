import { z } from 'zod'

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i)

const pageSizeSchema = z.coerce.number().int().min(1).max(100).default(20)

export const cursorQuerySchema = z.object({
  cursor: objectIdSchema.optional(),
  limit: pageSizeSchema,
})

export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: pageSizeSchema,
})

export function cursorPageSchema<Item extends z.ZodType>(itemSchema: Item) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().nullable(),
  })
}

export function pageSchema<Item extends z.ZodType>(itemSchema: Item) {
  return z.object({
    items: z.array(itemSchema),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    total: z.number().int().min(0),
  })
}

export type CursorQuery = z.infer<typeof cursorQuerySchema>
export type PageQuery = z.infer<typeof pageQuerySchema>

export interface CursorPage<Item> {
  items: Item[]
  nextCursor: string | null
}

export interface Page<Item> {
  items: Item[]
  page: number
  pageSize: number
  total: number
}
