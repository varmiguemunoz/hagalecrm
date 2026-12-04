import { describe, expect, it } from 'vitest'
import { cursorQuerySchema } from './pagination.contract.js'

describe('cursorQuerySchema', () => {
  it('uses 20 items per page when no limit is sent', () => {
    expect(cursorQuerySchema.parse({})).toEqual({ limit: 20 })
  })

  it('reads the limit from a query string', () => {
    expect(cursorQuerySchema.parse({ limit: '50' }).limit).toBe(50)
  })

  it('rejects a cursor that is not a database id', () => {
    expect(cursorQuerySchema.safeParse({ cursor: 'abc' }).success).toBe(false)
  })

  it('rejects more than 100 items per page', () => {
    expect(cursorQuerySchema.safeParse({ limit: 101 }).success).toBe(false)
  })
})
