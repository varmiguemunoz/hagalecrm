import { describe, expect, it } from 'vitest'
import { canConvertToAgency } from '@/modules/crm-settings/lib/can-convert'

describe('canConvertToAgency', () => {
  it('lets only the admin of a CRM without agency convert it', () => {
    expect(canConvertToAgency({ role: 'admin', parentAgencyId: null })).toBe(true)
    expect(canConvertToAgency({ role: 'seller', parentAgencyId: null })).toBe(false)
    expect(canConvertToAgency({ role: 'admin', parentAgencyId: '665f1a2b3c4d5e6f7a8b9c01' })).toBe(false)
  })
})
