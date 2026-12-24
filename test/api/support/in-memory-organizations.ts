import {
  CrmAgreementRepository,
  MembershipRepository,
  OrganizationRepository,
  type CrmAgreement,
  type CrmAgreementTerms,
  type MemberSince,
  type Membership,
  type NewOrganization,
  type Organization,
  type WorkspaceRef,
} from '@/modules/workspaces'
import { LastContextRepository } from '@/modules/workspaces/repositories/last-context.repository'
import type { CrmSearch, OrganizationChanges } from '@/modules/workspaces/types/organization.types'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryOrganizationRepository extends OrganizationRepository {
  private readonly organizations: Organization[] = []

  constructor() {
    super(null as never)
  }

  override async findById(id: string) {
    return this.organizations.find((organization) => organization.id === id) ?? null
  }

  override async findByIds(ids: string[]) {
    return this.organizations.filter((organization) => ids.includes(organization.id))
  }

  override async listActiveCrmIds() {
    return this.organizations.filter((organization) => organization.type === 'crm' && organization.status === 'active').map(({ id }) => id)
  }

  override async searchCrmsOfAgency(agencyId: string, { search = '', page, pageSize }: CrmSearch) {
    const matches = this.organizations.filter(
      (organization) => organization.parentAgencyId === agencyId && organization.name.toLowerCase().includes(search.toLowerCase()),
    )
    const start = (page - 1) * pageSize
    return { items: matches.slice(start, start + pageSize), total: matches.length }
  }

  override async create(organization: NewOrganization) {
    const created = { ...organization, crmType: organization.crmType ?? null, id: fakeObjectId(), createdAt: new Date() }
    this.organizations.push(created)
    return created
  }

  override async update(id: string, changes: OrganizationChanges) {
    const organization = this.organizations.find((candidate) => candidate.id === id)
    if (!organization) throw new Error(`Organization ${id} not found`)

    Object.assign(organization, changes)
    return { ...organization }
  }

  override async delete(id: string) {
    const index = this.organizations.findIndex((organization) => organization.id === id)
    if (index >= 0) this.organizations.splice(index, 1)
  }
}

export class InMemoryCrmAgreementRepository extends CrmAgreementRepository {
  private readonly agreements = new Map<string, CrmAgreement>()

  constructor() {
    super(null as never)
  }

  override async findByCrm(crmId: string) {
    return this.agreements.get(crmId) ?? null
  }

  override async findByCrms(crmIds: string[]) {
    return crmIds.flatMap((crmId) => this.agreements.get(crmId) ?? [])
  }

  override async save(crmId: string, terms: CrmAgreementTerms) {
    const agreement = { ...terms, crmId, updatedAt: new Date() }
    this.agreements.set(crmId, agreement)
    return agreement
  }

  override async deleteAllOfCrm(crmId: string) {
    this.agreements.delete(crmId)
  }
}

export class InMemoryMembershipRepository extends MembershipRepository {
  private memberships: MemberSince[] = []

  constructor() {
    super(null as never)
  }

  override async listByUser(userId: string) {
    return this.memberships.filter((membership) => membership.userId === userId).map(withoutDate)
  }

  override async listByOrganization(organizationId: string) {
    return this.memberships.filter((membership) => membership.organizationId === organizationId)
  }

  override async save(membership: Membership) {
    const existing = this.find(membership.userId, membership.organizationId)
    if (existing) existing.role = membership.role
    else this.memberships.push({ ...membership, joinedAt: new Date() })
  }

  override async remove(userId: string, organizationId: string) {
    this.memberships = this.memberships.filter(
      (membership) => !(membership.userId === userId && membership.organizationId === organizationId),
    )
  }

  override async removeAllOf(organizationId: string) {
    this.memberships = this.memberships.filter((membership) => membership.organizationId !== organizationId)
  }

  private find(userId: string, organizationId: string) {
    return this.memberships.find((membership) => membership.userId === userId && membership.organizationId === organizationId)
  }
}

function withoutDate({ userId, organizationId, role }: MemberSince): Membership {
  return { userId, organizationId, role }
}

export class InMemoryLastContextRepository extends LastContextRepository {
  private readonly lastContexts = new Map<string, WorkspaceRef>()

  constructor() {
    super(null as never)
  }

  override async find(userId: string) {
    return this.lastContexts.get(userId) ?? null
  }

  override async save(userId: string, workspace: WorkspaceRef) {
    this.lastContexts.set(userId, workspace)
  }
}
