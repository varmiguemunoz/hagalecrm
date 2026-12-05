import type { AgencyMembership } from '@hagalecrm/shared'
import type { CurrentWorkspace } from '@/modules/workspaces/hooks/current-workspace'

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
