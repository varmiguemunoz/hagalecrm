import type { LastContextRepository } from '@/modules/organizations/domain/last-context.repository'
import type { MemberSince, Membership } from '@/modules/organizations/domain/membership'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { CrmAgreement, CrmAgreementTerms } from '@/modules/organizations/domain/crm-agreement'
import type { CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import type { NewOrganization, Organization, OrganizationChanges } from '@/modules/organizations/domain/organization'
import type { CrmSearch, OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import type { WorkspaceRef } from '@/modules/organizations/domain/workspace-ref'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryOrganizationRepository implements OrganizationRepository {
  private readonly organizations: Organization[] = []

  async findById(id: string) {
    return this.organizations.find((organization) => organization.id === id) ?? null
  }

  async findByIds(ids: string[]) {
    return this.organizations.filter((organization) => ids.includes(organization.id))
  }

  async listActiveCrmIds() {
    return this.organizations.filter((organization) => organization.type === 'crm' && organization.status === 'active').map(({ id }) => id)
  }

  async searchCrmsOfAgency(agencyId: string, { search = '', page, pageSize }: CrmSearch) {
    const matches = this.organizations.filter(
      (organization) => organization.parentAgencyId === agencyId && organization.name.toLowerCase().includes(search.toLowerCase()),
    )
    const start = (page - 1) * pageSize
    return { items: matches.slice(start, start + pageSize), total: matches.length }
  }

  async create(organization: NewOrganization) {
    const created = { ...organization, id: fakeObjectId(), createdAt: new Date() }
    this.organizations.push(created)
    return created
  }

  async update(id: string, changes: OrganizationChanges) {
    const organization = this.organizations.find((candidate) => candidate.id === id)
    if (!organization) throw new Error(`Organization ${id} not found`)

    Object.assign(organization, changes)
    return { ...organization }
  }
}

export class InMemoryCrmAgreementRepository implements CrmAgreementRepository {
  private readonly agreements = new Map<string, CrmAgreement>()

  async findByCrm(crmId: string) {
    return this.agreements.get(crmId) ?? null
  }

  async findByCrms(crmIds: string[]) {
    return crmIds.flatMap((crmId) => this.agreements.get(crmId) ?? [])
  }

  async save(crmId: string, terms: CrmAgreementTerms) {
    const agreement = { ...terms, crmId, updatedAt: new Date() }
    this.agreements.set(crmId, agreement)
    return agreement
  }
}

export class InMemoryMembershipRepository implements MembershipRepository {
  private memberships: MemberSince[] = []

  async listByUser(userId: string) {
    return this.memberships.filter((membership) => membership.userId === userId).map(withoutDate)
  }

  async listByOrganization(organizationId: string) {
    return this.memberships.filter((membership) => membership.organizationId === organizationId)
  }

  async save(membership: Membership) {
    const existing = this.find(membership.userId, membership.organizationId)
    if (existing) existing.role = membership.role
    else this.memberships.push({ ...membership, joinedAt: new Date() })
  }

  async remove(userId: string, organizationId: string) {
    this.memberships = this.memberships.filter(
      (membership) => !(membership.userId === userId && membership.organizationId === organizationId),
    )
  }

  private find(userId: string, organizationId: string) {
    return this.memberships.find((membership) => membership.userId === userId && membership.organizationId === organizationId)
  }
}

function withoutDate({ userId, organizationId, role }: MemberSince): Membership {
  return { userId, organizationId, role }
}

export class InMemoryLastContextRepository implements LastContextRepository {
  private readonly lastContexts = new Map<string, WorkspaceRef>()

  async find(userId: string) {
    return this.lastContexts.get(userId) ?? null
  }

  async save(userId: string, workspace: WorkspaceRef) {
    this.lastContexts.set(userId, workspace)
  }
}
