import { describe, expect, it } from 'vitest'
import { canDeleteCrm } from '@/modules/crm-settings/lib/can-delete'

const AGENCY = '6b2cb77a578ae92ed920c001'
const OTHER_AGENCY = '6b2cb77a578ae92ed920c002'
const agencyOwner = { organizationType: 'agency' as const, organizationId: AGENCY, organizationName: 'Faro', role: 'owner' as const }

describe('canDeleteCrm', () => {
  it('lets the admins of a CRM of their own delete it, never the sellers', () => {
    expect(canDeleteCrm({ role: 'admin', parentAgencyId: null }, [])).toBe(true)
    expect(canDeleteCrm({ role: 'seller', parentAgencyId: null }, [])).toBe(false)
  })

  it('lets only the owner and admins of its agency delete a client CRM', () => {
    const clientCrm = { role: 'admin' as const, parentAgencyId: AGENCY }

    expect(canDeleteCrm(clientCrm, [agencyOwner])).toBe(true)
    expect(canDeleteCrm(clientCrm, [{ ...agencyOwner, role: 'agency_admin' }])).toBe(true)
    expect(canDeleteCrm(clientCrm, [])).toBe(false)
    expect(canDeleteCrm(clientCrm, [{ ...agencyOwner, organizationId: OTHER_AGENCY }])).toBe(false)
  })
})
