import { Injectable } from '@nestjs/common'
import { UserRepository } from '@/modules/auth'
import { LeadRepository } from '@/modules/leads'
import { defaultRecipientIds } from '@/modules/notifications/helpers/default-recipients.helper'
import { OrganizationRepository, WorkspaceMembersRepository } from '@/modules/workspaces'

@Injectable()
class NotificationDirectoryService {
  constructor(
    private readonly organizations: OrganizationRepository,
    private readonly members: WorkspaceMembersRepository,
    private readonly users: UserRepository,
    private readonly leads: LeadRepository,
  ) {}

  async leadExists(crmId: string, leadId: string) {
    return (await this.leads.findById(crmId, leadId)) !== null
  }

  async organizationExists(organizationId: string) {
    return (await this.organizations.findById(organizationId)) !== null
  }

  async crmName(crmId: string) {
    return (await this.organizations.findById(crmId))?.name ?? ''
  }

  async defaultRecipientIds(crmId: string) {
    return defaultRecipientIds(await this.members.list(crmId))
  }

  crmMembers(crmId: string) {
    return this.members.list(crmId)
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

export { NotificationDirectoryService }
