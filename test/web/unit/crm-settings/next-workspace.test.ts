import { describe, expect, it } from 'vitest'
import { nextWorkspace } from '@/modules/crm-settings/lib/next-workspace'

const AGENCY = '6b2cb77a578ae92ed920c001'
const CRM = '6b2cb77a578ae92ed920c002'
const agency = { organizationType: 'agency' as const, organizationId: AGENCY, organizationName: 'Faro', role: 'owner' as const }
const crm = {
  organizationType: 'crm' as const,
  organizationId: CRM,
  organizationName: 'Taller',
  parentAgencyId: null,
  role: 'admin' as const,
}

describe('nextWorkspace', () => {
  it('goes to another CRM the person still has, before the agency', () => {
    expect(nextWorkspace([agency, crm])).toEqual({ kind: 'crm', id: CRM })
  })

  it('goes to the agency when no CRM of their own is left', () => {
    expect(nextWorkspace([agency])).toEqual({ kind: 'agency', id: AGENCY })
  })

  it('has nowhere to go when the deleted CRM was the only space', () => {
    expect(nextWorkspace([])).toBeNull()
  })
})
