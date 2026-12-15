import { Inject, Injectable } from '@nestjs/common'
import type { ActivityDirectory } from '@/modules/activities/ports/activity-directory'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth'
import { CRM_PEOPLE, type CrmPeople, LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads'

@Injectable()
export class LeadActivityDirectory implements ActivityDirectory {
  constructor(
    @Inject(LEAD_REPOSITORY) private readonly leads: LeadRepository,
    @Inject(CRM_PEOPLE) private readonly people: CrmPeople,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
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
