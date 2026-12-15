import { Inject, Injectable } from '@nestjs/common'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth'
import { defaultRecipientIds } from '@/modules/notifications/domain/default-recipients'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository, WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/workspaces'
import type { NotificationDirectory } from '@/modules/notifications/ports/notification-directory'

@Injectable()
export class OrganizationNotificationDirectory implements NotificationDirectory {
  constructor(
    @Inject(ORGANIZATION_REPOSITORY) private readonly organizations: OrganizationRepository,
    @Inject(WORKSPACE_MEMBERS) private readonly members: WorkspaceMembers,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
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
    return users.map((user) => ({ userId: user.id, email: user.email, phone: user.phone, name: user.name }))
  }

  async userName(userId: string) {
    const user = await this.users.findById(userId)
    return user?.name ?? user?.email ?? null
  }

  activeCrmIds() {
    return this.organizations.listActiveCrmIds()
  }
}
