import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { NotificationDirectory } from '@/modules/notifications/domain/notification-ports'
import type { MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

export class OrganizationNotificationDirectory implements NotificationDirectory {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly memberships: MembershipRepository,
    private readonly users: UserRepository,
  ) {}

  async crmName(crmId: string) {
    return (await this.organizations.findById(crmId))?.name ?? ''
  }

  async crmAdminIds(crmId: string) {
    const members = await this.memberships.listByOrganization(crmId)
    return members.filter((member) => member.role === 'admin').map((member) => member.userId)
  }

  async crmMemberIds(crmId: string) {
    const members = await this.memberships.listByOrganization(crmId)
    return members.map((member) => member.userId)
  }

  async recipients(userIds: string[]) {
    const users = await this.users.findByIds(userIds)
    return users.map((user) => ({ userId: user.id, email: user.email, name: user.name }))
  }

  async userName(userId: string) {
    const user = await this.users.findById(userId)
    return user?.name ?? user?.email ?? null
  }

  activeCrmIds() {
    return this.organizations.listActiveCrmIds()
  }
}
