import type { AgencyMembership, CrmMembership, Membership } from '@hagalecrm/shared'
import type { CurrentWorkspace } from '@/modules/workspaces/types/workspaces.types'

function simplify(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function matchesSearch(name: string, search: string) {
  return simplify(name).includes(simplify(search.trim()))
}

export function pickContextAgencyId(workspace: CurrentWorkspace, agencies: AgencyMembership[]) {
  const agencyIds = agencies.map((agency) => agency.organizationId)
  const candidate = workspace.kind === 'agency' ? workspace.id : workspace.parentAgencyId
  if (candidate && agencyIds.includes(candidate)) return candidate
  return agencyIds[0] ?? null
}

export function isAgency(membership: Membership): membership is AgencyMembership {
  return membership.organizationType === 'agency'
}

export function isCrm(membership: Membership): membership is CrmMembership {
  return membership.organizationType === 'crm'
}

export function agenciesFirst(first: Membership, second: Membership) {
  if (first.organizationType === second.organizationType) return first.organizationName.localeCompare(second.organizationName)
  return first.organizationType === 'agency' ? -1 : 1
}
