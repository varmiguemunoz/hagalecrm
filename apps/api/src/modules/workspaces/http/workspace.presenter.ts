import type { AgencyCrmDetail, AgencyCrmSummary, AgencyWorkspace, CrmWorkspace, Me, Membership, SavedCrmAgreement } from '@hagalecrm/shared'
import type { CrmWithAgreement } from '@/modules/workspaces/application/list-agency-crms'
import type { MembershipWithOrganization, MyWorkspaces } from '@/modules/workspaces/application/list-my-workspaces'
import type { CrmAgreement } from '@/modules/workspaces/domain/crm-agreement'
import { isAgencyRole } from '@/modules/workspaces/domain/membership'
import type { AgencyRequestAccess, CrmRequestAccess } from '@/modules/workspaces/http/workspace-request'

export function toAgencyWorkspace({ organization, role }: AgencyRequestAccess): AgencyWorkspace {
  return { id: organization.id, name: organization.name, status: organization.status, myRole: role }
}

export function toCrmWorkspace({ organization, role }: CrmRequestAccess): CrmWorkspace {
  return {
    id: organization.id,
    name: organization.name,
    status: organization.status,
    parentAgencyId: organization.parentAgencyId,
    myRole: role,
  }
}

export function toAgencyCrmSummary({ crm, agreement }: CrmWithAgreement): AgencyCrmSummary {
  return {
    id: crm.id,
    name: crm.name,
    status: crm.status,
    agreement: agreement ? toAgreementSummary(agreement) : null,
    createdAt: crm.createdAt.toISOString(),
  }
}

export function toAgencyCrmDetail({ crm, agreement }: CrmWithAgreement): AgencyCrmDetail {
  return {
    id: crm.id,
    name: crm.name,
    status: crm.status,
    agreement: agreement ? toSavedAgreement(agreement) : null,
    createdAt: crm.createdAt.toISOString(),
  }
}

export function toSavedAgreement(agreement: CrmAgreement): SavedCrmAgreement {
  return {
    guaranteedLeadsPerMonth: agreement.guaranteedLeadsPerMonth,
    estimatedLeadsMin: agreement.estimatedLeadsMin,
    estimatedLeadsMax: agreement.estimatedLeadsMax,
    adSpendCents: agreement.adSpendCents,
    monthlyPriceCents: agreement.monthlyPriceCents,
    currency: agreement.currency,
    startsOn: agreement.startsOn,
    billingDay: agreement.billingDay,
    addOns: agreement.addOns.map(({ name, priceCents }) => ({ name, priceCents })),
    updatedAt: agreement.updatedAt.toISOString(),
  }
}

function toAgreementSummary({ guaranteedLeadsPerMonth, monthlyPriceCents, currency }: CrmAgreement) {
  return { guaranteedLeadsPerMonth, monthlyPriceCents, currency }
}

export function toMyWorkspacesResponse(workspaces: MyWorkspaces): Pick<Me, 'memberships' | 'lastContext'> {
  return {
    memberships: workspaces.memberships.map(toMembershipResponse),
    lastContext: workspaces.lastContext,
  }
}

function toMembershipResponse({ organization, role }: MembershipWithOrganization): Membership {
  if (isAgencyRole(role)) {
    return { organizationType: 'agency', organizationId: organization.id, organizationName: organization.name, role }
  }

  return {
    organizationType: 'crm',
    organizationId: organization.id,
    organizationName: organization.name,
    parentAgencyId: organization.parentAgencyId,
    role,
  }
}
