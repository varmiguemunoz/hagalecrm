export function agencyCrmsPath(agencyId: string) {
  return `/agency/${agencyId}/crms`
}

export function newAgencyCrmPath(agencyId: string) {
  return `${agencyCrmsPath(agencyId)}/new`
}

export function agencyCrmPath(agencyId: string, crmId: string) {
  return `${agencyCrmsPath(agencyId)}/${crmId}`
}

export function agencyCrmAgreementPath(agencyId: string, crmId: string) {
  return `${agencyCrmPath(agencyId, crmId)}/agreement`
}

export function crmAgreementPath(crmId: string) {
  return `/crm/${crmId}/agreement`
}
