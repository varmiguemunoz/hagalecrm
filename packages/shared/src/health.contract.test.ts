import { describe, expect, it } from 'vitest'
import { healthSchema } from './health.contract.js'

describe('healthSchema', () => {
  it('accepts a healthy response', () => {
    expect(healthSchema.parse({ status: 'ok', database: 'up' })).toEqual({ status: 'ok', database: 'up' })
  })

  it('rejects an unknown status', () => {
    expect(healthSchema.safeParse({ status: 'maybe', database: 'up' }).success).toBe(false)
  })
})
