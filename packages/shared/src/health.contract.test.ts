import { describe, expect, it } from 'vitest'
import { healthSchema } from './health.contract.js'

describe('healthSchema', () => {
  it('accepts a healthy response', () => {
    const health = { status: 'ok', database: 'up', cache: 'up' }

    expect(healthSchema.parse(health)).toEqual(health)
  })

  it('accepts a response with a dependency down', () => {
    expect(healthSchema.safeParse({ status: 'down', database: 'up', cache: 'down' }).success).toBe(true)
  })

  it('rejects an unknown status', () => {
    expect(healthSchema.safeParse({ status: 'maybe', database: 'up', cache: 'up' }).success).toBe(false)
  })
})
