import { z } from 'zod'

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i)

export const cursorQuerySchema = z.object({
  cursor: objectIdSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export function cursorPageSchema<Item extends z.ZodType>(itemSchema: Item) {
  return z.object({
    items: z.array(itemSchema),
    nextCursor: z.string().nullable(),
  })
}

export type CursorQuery = z.infer<typeof cursorQuerySchema>

export interface CursorPage<Item> {
  items: Item[]
  nextCursor: string | null
}
