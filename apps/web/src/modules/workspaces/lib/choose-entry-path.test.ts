import type { Me } from '@hagalecrm/shared'
import { describe, expect, it } from 'vitest'
import { chooseEntryPath } from '@/modules/workspaces/lib/choose-entry-path'

const AGENCY_ID = 'a'.repeat(24)
const CRM_ID = 'c'.repeat(24)
const OTHER_CRM_ID = 'd'.repeat(24)

type Membership = Me['memberships'][number]

const agencyMembership: Membership = {
  organizationType: 'agency',
  organizationId: AGENCY_ID,
  organizationName: 'Agencia Norte',
  role: 'owner',
}

function crmMembership(crmId: string): Membership {
  return { organizationType: 'crm', organizationId: crmId, organizationName: 'Clínica Sol', parentAgencyId: null, role: 'admin' }
}

describe('chooseEntryPath', () => {
  it('returns to the last workspace the user opened', () => {
    const path = chooseEntryPath({ memberships: [crmMembership(CRM_ID)], lastContext: { kind: 'crm', id: CRM_ID } })
    expect(path).toBe(`/crm/${CRM_ID}`)
  })

  it('returns to a client CRM reached through the agency', () => {
    const path = chooseEntryPath({ memberships: [agencyMembership], lastContext: { kind: 'crm', id: CRM_ID } })
    expect(path).toBe(`/crm/${CRM_ID}`)
  })

  it('ignores a last workspace the user lost access to', () => {
    const path = chooseEntryPath({ memberships: [crmMembership(CRM_ID)], lastContext: { kind: 'crm', id: OTHER_CRM_ID } })
    expect(path).toBe(`/crm/${CRM_ID}`)
  })

  it('opens the agency before any CRM', () => {
    const path = chooseEntryPath({ memberships: [crmMembership(CRM_ID), agencyMembership], lastContext: null })
    expect(path).toBe(`/agency/${AGENCY_ID}`)
  })

  it('opens the only CRM directly', () => {
    expect(chooseEntryPath({ memberships: [crmMembership(CRM_ID)], lastContext: null })).toBe(`/crm/${CRM_ID}`)
  })

  it('asks the user to choose between several CRMs', () => {
    const memberships = [crmMembership(CRM_ID), crmMembership(OTHER_CRM_ID)]
    expect(chooseEntryPath({ memberships, lastContext: null })).toBe('/select-workspace')
  })

  it('sends a user without workspaces to onboarding', () => {
    expect(chooseEntryPath({ memberships: [], lastContext: null })).toBe('/onboarding')
  })
})
