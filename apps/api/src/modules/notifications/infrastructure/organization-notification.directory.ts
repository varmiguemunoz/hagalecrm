import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { NotificationDirectory } from '@/modules/notifications/domain/notification-ports'
import { defaultRecipientIds } from '@/modules/notifications/domain/default-recipients'
import type { WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import type { OrganizationRepository } from '@/modules/organizations/domain/organization.repository'

export class OrganizationNotificationDirectory implements NotificationDirectory {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly members: WorkspaceMembers,
    private readonly users: UserRepository,
  ) {}

  async crmName(crmId: string) {
    return (await this.organizations.findById(crmId))?.name ?? ''
  }

  async defaultRecipientIds(crmId: string) {
    return defaultRecipientIds(await this.members.list(crmId))
  }

  async crmMemberIds(crmId: string) {
    const members = await this.members.list(crmId)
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
