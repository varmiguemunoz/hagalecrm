import type { AgencyCrmDetail, AgencyCrmSummary, AgencyWorkspace, CrmWorkspace, Me, Membership, SavedCrmAgreement } from '@hagalecrm/shared'
import { isAgencyRole } from '@/modules/workspaces/helpers/membership.helper'
import { crmTypeOf } from '@/modules/workspaces/helpers/organization.helper'
import type { CrmAgreement, CrmWithAgreement } from '@/modules/workspaces/types/crm-agreement.types'
import type { MembershipWithOrganization, MyWorkspaces } from '@/modules/workspaces/types/my-workspaces.types'
import type { AgencyRequestAccess, CrmRequestAccess } from '@/modules/workspaces/types/workspace-request.types'

function toAgencyWorkspace({ organization, role }: AgencyRequestAccess): AgencyWorkspace {
  return { id: organization.id, name: organization.name, status: organization.status, myRole: role }
}

function toCrmWorkspace({ organization, role }: CrmRequestAccess): CrmWorkspace {
  return {
    id: organization.id,
    name: organization.name,
    status: organization.status,
    parentAgencyId: organization.parentAgencyId,
    crmType: crmTypeOf(organization),
    myRole: role,
  }
}

function toAgencyCrmSummary({ crm, agreement }: CrmWithAgreement): AgencyCrmSummary {
  return {
    id: crm.id,
    name: crm.name,
    status: crm.status,
    crmType: crmTypeOf(crm),
    agreement: agreement ? toAgreementSummary(agreement) : null,
    createdAt: crm.createdAt.toISOString(),
  }
}

function toAgencyCrmDetail({ crm, agreement }: CrmWithAgreement): AgencyCrmDetail {
  return {
    id: crm.id,
    name: crm.name,
    status: crm.status,
    crmType: crmTypeOf(crm),
    agreement: agreement ? toSavedAgreement(agreement) : null,
    createdAt: crm.createdAt.toISOString(),
  }
}

function toSavedAgreement(agreement: CrmAgreement): SavedCrmAgreement {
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

function toMyWorkspacesResponse(workspaces: MyWorkspaces): Pick<Me, 'memberships' | 'lastContext'> {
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

export { toAgencyCrmDetail, toAgencyCrmSummary, toAgencyWorkspace, toCrmWorkspace, toMyWorkspacesResponse, toSavedAgreement }
