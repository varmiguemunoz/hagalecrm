import { describe, expect, it } from 'vitest'
import { themeSchema } from '@/modules/core/theme/theme.schema'
import { themes } from '@/themes'

describe('themes', () => {
  it.each(Object.entries(themes))('%s follows the theme schema', (_name, theme) => {
    expect(themeSchema.safeParse(theme).success).toBe(true)
  })
})
