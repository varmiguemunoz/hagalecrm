import type { Membership } from '@hagalecrm/shared'
import { describe, expect, it } from 'vitest'
import { agenciesFirst, isAgency, isCrm, matchesSearch } from '@/modules/workspaces/lib/workspace-search'

const membership = (organizationType: 'agency' | 'crm', organizationName: string) => ({ organizationType, organizationName }) as Membership

describe('workspace search', () => {
  it('matches names without caring about accents or case', () => {
    expect(matchesSearch('Clínica Sonrisa', ' clinica ')).toBe(true)
    expect(matchesSearch('Taller Ruiz', 'sonrisa')).toBe(false)
  })

  it('tells agencies from CRMs', () => {
    expect(isAgency(membership('agency', 'Faro'))).toBe(true)
    expect(isCrm(membership('agency', 'Faro'))).toBe(false)
  })

  it('lists agencies first and then by name', () => {
    const sorted = [membership('crm', 'Beta'), membership('agency', 'Zeta'), membership('crm', 'Alfa')].sort(agenciesFirst)

    expect(sorted.map((item) => item.organizationName)).toEqual(['Zeta', 'Alfa', 'Beta'])
  })
})
