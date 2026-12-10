import { describe, expect, it } from 'vitest'
import { membershipSchema } from './membership.contract.js'

const agencyId = '6752f0c3a1b2c3d4e5f60718'
const crmId = '6752f0c3a1b2c3d4e5f60719'

describe('membershipSchema', () => {
  it('accepts an agency membership with an agency role', () => {
    const membership = { organizationType: 'agency', organizationId: agencyId, organizationName: 'Ali Muñoz Advisory', role: 'owner' }

    expect(membershipSchema.safeParse(membership).success).toBe(true)
  })

  it('rejects an agency membership with a CRM role', () => {
    const membership = { organizationType: 'agency', organizationId: agencyId, organizationName: 'Ali Muñoz Advisory', role: 'seller' }

    expect(membershipSchema.safeParse(membership).success).toBe(false)
  })

  it('accepts a CRM membership that belongs to an agency', () => {
    const membership = {
      organizationType: 'crm',
      organizationId: crmId,
      organizationName: 'Monteleone Investments',
      parentAgencyId: agencyId,
      role: 'seller',
    }

    expect(membershipSchema.safeParse(membership).success).toBe(true)
  })
})
