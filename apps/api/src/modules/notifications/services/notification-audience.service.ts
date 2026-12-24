import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import { NotificationAudience } from '@/core/notifications/notification-audience'
import type { NotificationEvent, NotificationMessage } from '@/core/notifications/notification.types'
import type { TaskNotice } from '@/modules/activities'
import type { LeadNotice, LeadOwnerChange } from '@/modules/leads'
import { newLeadRecipientIds } from '@/modules/notifications/helpers/new-lead-recipients.helper'
import { leadLink, tasksLink } from '@/modules/notifications/helpers/notification-link.helper'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { NoticeRecipientsService } from '@/modules/notifications/services/notice-recipients.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { DueTask, Notice, WeeklyReport } from '@/modules/notifications/types/notification.types'
import type { InvitationMessage } from '@/modules/team'

@Injectable()
class NotificationAudienceService extends NotificationAudience {
  constructor(
    private readonly notices: NoticeRecipientsService,
    private readonly settings: NotificationSettingsRepository,
    private readonly directory: NotificationDirectoryService,
  ) {
    super()
  }

  messagesFor(event: NotificationEvent, payload: unknown, sourceId?: string): Promise<NotificationMessage[]> {
    switch (event) {
      case 'invitation.sent':
        return this.invitation(payload as InvitationMessage, sourceId)
      case 'lead.created':
        return this.whileLeadExists(payload as LeadNotice, (notice) => this.newLead(notice))
      case 'lead.owner_changed':
        return this.whileLeadExists(payload as LeadOwnerChange, (change) => this.leadAssigned(change))
      case 'task.assigned':
        return this.whileLeadExists(payload as TaskNotice, (task) => this.taskAssigned(task))
      case 'task.due':
        return this.taskDue(payload as DueTask)
      case 'report.weekly':
        return this.weeklyReport(payload as WeeklyReport)
    }
  }

  private async whileLeadExists<Payload extends { crmId: string; leadId: string }>(
    payload: Payload,
    messagesOf: (payload: Payload) => Promise<NotificationMessage[]>,
  ) {
    if (!(await this.directory.leadExists(payload.crmId, payload.leadId))) return []
    return messagesOf(payload)
  }

  private async invitation(invitation: InvitationMessage, sourceId?: string): Promise<NotificationMessage[]> {
    const { organizationId } = invitation
    if (organizationId && !(await this.directory.organizationExists(organizationId))) return []

    const link = `${env.FRONTEND_URL.replace(/\/$/, '')}/invitations/${invitation.token}`
    const recipient = { userId: null, email: invitation.email, phone: null }
    return [{ recipient, data: { ...invitation, link }, idempotencyKey: `invitation-${sourceId}` }]
  }

  private async newLead({ crmId, leadId, leadName, actorId }: LeadNotice) {
    const { newLeadRecipients } = await this.settings.get(crmId)
    const userIds = newLeadRecipientIds(await this.directory.crmMembers(crmId), newLeadRecipients)
    const notice: Notice = { crmId, userIds, exceptUserId: actorId, type: 'new_lead', params: { leadName }, link: leadLink(crmId, leadId) }
    return this.notices.withLead(await this.notices.messagesFor(notice), crmId, leadId)
  }

  private async leadAssigned({ crmId, leadId, leadName, actorId, ownerId }: LeadOwnerChange) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { leadName, actorName }
    const link = leadLink(crmId, leadId)
    return this.notices.messagesFor({ crmId, userIds: [ownerId], exceptUserId: actorId, type: 'lead_assigned', params, link })
  }

  private async taskAssigned({ crmId, leadId, title, assigneeId, actorId }: TaskNotice) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { title, actorName }
    const link = leadLink(crmId, leadId)
    return this.notices.messagesFor({ crmId, userIds: [assigneeId], exceptUserId: actorId, type: 'task_assigned', params, link })
  }

  private taskDue({ crmId, title, assigneeId, dueAt }: DueTask) {
    const params = { title, dueAt: new Date(dueAt).toISOString() }
    return this.notices.messagesFor({ crmId, userIds: [assigneeId], type: 'task_due', params, link: tasksLink(crmId) })
  }

  private async weeklyReport(report: WeeklyReport) {
    const { weeklyReportRecipients } = await this.settings.get(report.crmId)
    const userIds = weeklyReportRecipients ?? (await this.directory.defaultRecipientIds(report.crmId))
    const recipients = await this.directory.recipients(userIds)
    const data = { ...report, link: `${env.FRONTEND_URL}/crm/${report.crmId}` }
    return recipients
      .filter((recipient) => recipient.email)
      .map(({ userId, email }) => ({ recipient: { userId, email, phone: null }, data }))
  }
}

export { NotificationAudienceService }
