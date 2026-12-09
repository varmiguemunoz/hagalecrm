import type { FONT_STACKS } from '@/modules/core/theme/font-stacks'
import type { z } from 'zod'
import type { themeSchema } from '@/modules/core/theme/theme.schema'

export type FontName = keyof typeof FONT_STACKS

export type Theme = z.infer<typeof themeSchema>
