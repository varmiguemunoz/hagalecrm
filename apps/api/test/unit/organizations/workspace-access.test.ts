import { describe, expect, it } from 'vitest'
import type { Membership } from '@/modules/organizations/domain/membership'
import type { Organization } from '@/modules/organizations/domain/organization'
import { canOpenWorkspace, resolveAgencyRole, resolveCrmRole } from '@/modules/organizations/domain/workspace-access'

const agency: Organization = {
  id: 'agency_a',
  type: 'agency',
  name: 'Agency A',
  status: 'active',
  parentAgencyId: null,
  createdAt: new Date(),
}
const crm: Organization = { id: 'crm_a1', type: 'crm', name: 'CRM A1', status: 'active', parentAgencyId: 'agency_a', createdAt: new Date() }
const standaloneCrm: Organization = { ...crm, id: 'crm_solo', parentAgencyId: null }

function membership(organizationId: string, role: Membership['role']): Membership {
  return { userId: 'user_1', organizationId, role }
}

describe('resolveCrmRole', () => {
  it('gives a CRM member the role of their membership', () => {
    expect(resolveCrmRole(crm, [membership('crm_a1', 'seller')])).toBe('seller')
  })

  it('makes the agency owner an admin of every CRM of the agency', () => {
    expect(resolveCrmRole(crm, [membership('agency_a', 'owner')])).toBe('admin')
  })

  it('makes an agency admin an admin of every CRM of the agency', () => {
    expect(resolveCrmRole(crm, [membership('agency_a', 'agency_admin')])).toBe('admin')
  })

  it('denies a member of another agency', () => {
    expect(resolveCrmRole(crm, [membership('agency_b', 'owner')])).toBeNull()
  })

  it('denies everyone but the agency on a standalone CRM they are not part of', () => {
    expect(resolveCrmRole(standaloneCrm, [membership('agency_a', 'owner')])).toBeNull()
  })

  it('denies CRM members when the CRM is inactive', () => {
    expect(resolveCrmRole({ ...crm, status: 'inactive' }, [membership('crm_a1', 'admin')])).toBeNull()
  })

  it('still lets the agency into an inactive CRM so it can manage it', () => {
    expect(resolveCrmRole({ ...crm, status: 'inactive' }, [membership('agency_a', 'owner')])).toBe('admin')
  })

  it('returns no role when the organization is an agency', () => {
    expect(resolveCrmRole(agency, [membership('agency_a', 'owner')])).toBeNull()
  })
})

describe('resolveAgencyRole', () => {
  it('gives an agency member the role of their membership', () => {
    expect(resolveAgencyRole(agency, [membership('agency_a', 'agency_admin')])).toBe('agency_admin')
  })

  it('denies a member of one of its CRMs', () => {
    expect(resolveAgencyRole(agency, [membership('crm_a1', 'admin')])).toBeNull()
  })
})

describe('canOpenWorkspace', () => {
  it('refuses a reference that points to another organization', () => {
    expect(canOpenWorkspace({ kind: 'crm', id: 'crm_other' }, crm, [membership('crm_a1', 'seller')])).toBe(false)
  })

  it('refuses to open a CRM as if it were an agency', () => {
    expect(canOpenWorkspace({ kind: 'agency', id: 'crm_a1' }, crm, [membership('crm_a1', 'admin')])).toBe(false)
  })
})
