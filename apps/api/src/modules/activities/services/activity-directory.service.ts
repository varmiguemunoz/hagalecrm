import { Injectable } from '@nestjs/common'
import { UserRepository } from '@/modules/auth'
import { CrmPeopleService, LeadRepository } from '@/modules/leads'
import type { Activity, ActivityView } from '@/modules/activities/types/activity.types'

@Injectable()
class ActivityDirectoryService {
  constructor(
    private readonly leads: LeadRepository,
    private readonly people: CrmPeopleService,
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

  async withNames(crmId: string, activities: Activity[], includeLeads: boolean) {
    const userIds = activities.flatMap((activity) => [activity.actorId, activity.assigneeId]).filter((id) => id !== null)
    const leadIds = includeLeads ? activities.map((activity) => activity.leadId) : []
    const [users, leads] = await Promise.all([
      this.userNames([...new Set(userIds)]),
      leadIds.length ? this.leadNames(crmId, [...new Set(leadIds)]) : new Map<string, string>(),
    ])

    return activities.map((activity): ActivityView => ({
      ...activity,
      leadName: leads.get(activity.leadId) ?? null,
      actorName: users.get(activity.actorId) ?? null,
      assigneeName: activity.assigneeId ? (users.get(activity.assigneeId) ?? null) : null,
    }))
  }
}

export { ActivityDirectoryService }
