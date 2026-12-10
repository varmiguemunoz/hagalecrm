import type { ActivityDirectory } from '@/modules/activities/domain/activity-directory'
import type { UserRepository } from '@/modules/auth/domain/user.repository'
import type { CrmPeople } from '@/modules/leads/domain/crm-people'
import type { LeadRepository } from '@/modules/leads/domain/lead.repository'

export class LeadActivityDirectory implements ActivityDirectory {
  constructor(
    private readonly leads: LeadRepository,
    private readonly people: CrmPeople,
    private readonly users: UserRepository,
  ) {}

  async leadExists(crmId: string, leadId: string) {
    return (await this.leads.findById(crmId, leadId)) !== null
  }

  async leadNames(crmId: string, leadIds: string[]) {
    const leads = await this.leads.findByIds(crmId, leadIds)
    return new Map(leads.map((lead) => [lead.id, lead.name]))
  }

  async memberIds(crmId: string) {
    const people = await this.people.list(crmId)
    return people.map((person) => person.userId)
  }

  async userNames(userIds: string[]) {
    const users = await this.users.findByIds(userIds)
    const named = users.flatMap((user) => {
      const name = user.name ?? user.email
      return name ? [[user.id, name] as const] : []
    })
    return new Map(named)
  }
}
