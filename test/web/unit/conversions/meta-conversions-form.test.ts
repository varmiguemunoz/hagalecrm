import { describe, expect, it } from 'vitest'
import { metaConversionsFormSchema } from '@/modules/conversions/lib/meta-conversions-form'

const valid = { pixelId: '123456789012345', accessToken: 'EAAB'.repeat(10), testEventCode: '' }

describe('metaConversionsFormSchema', () => {
  it('sends an empty test event code as null and keeps a written one', () => {
    expect(metaConversionsFormSchema.parse(valid).testEventCode).toBeNull()
    expect(metaConversionsFormSchema.parse({ ...valid, testEventCode: '   ' }).testEventCode).toBeNull()
    expect(metaConversionsFormSchema.parse({ ...valid, testEventCode: ' TEST123 ' }).testEventCode).toBe('TEST123')
  })

  it('accepts a pixel id of 10 to 20 digits, trimmed', () => {
    expect(metaConversionsFormSchema.parse({ ...valid, pixelId: ' 1234567890 ' }).pixelId).toBe('1234567890')
    expect(metaConversionsFormSchema.safeParse({ ...valid, pixelId: '123456789' }).success).toBe(false)
    expect(metaConversionsFormSchema.safeParse({ ...valid, pixelId: '12345abcde' }).success).toBe(false)
  })

  it('requires the access token', () => {
    expect(metaConversionsFormSchema.safeParse({ ...valid, accessToken: '' }).success).toBe(false)
  })
})
