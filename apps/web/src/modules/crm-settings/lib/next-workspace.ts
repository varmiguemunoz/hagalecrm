import type { Me, WorkspaceRef } from '@hagalecrm/shared'

export function nextWorkspace(memberships: Me['memberships']): WorkspaceRef | null {
  const crm = memberships.find((membership) => membership.organizationType === 'crm')
  if (crm) return { kind: 'crm', id: crm.organizationId }

  const agency = memberships.find((membership) => membership.organizationType === 'agency')
  if (agency) return { kind: 'agency', id: agency.organizationId }

  return null
}
