import { describe, expect, it } from 'vitest'
import { agencyCrmsQuerySchema } from './workspace.contract.js'

describe('agencyCrmsQuerySchema', () => {
  it('starts on the first page with 20 CRMs when nothing is sent', () => {
    expect(agencyCrmsQuerySchema.parse({})).toEqual({ page: 1, pageSize: 20 })
  })

  it('trims the search text', () => {
    expect(agencyCrmsQuerySchema.parse({ search: '  monteleone ' }).search).toBe('monteleone')
  })

  it('rejects a page below 1', () => {
    expect(agencyCrmsQuerySchema.safeParse({ page: 0 }).success).toBe(false)
  })
})
