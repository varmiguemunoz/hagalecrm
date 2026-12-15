import { Inject, Injectable } from '@nestjs/common'
import { leadLink, tasksLink } from '@/modules/notifications/domain/notification'
import { NotifyUsers } from '@/modules/notifications/application/notify-users'
import {
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationSettingsRepository,
} from '@/modules/notifications/ports/notification-settings.repository'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/ports/notification-directory'

export interface LeadEvent {
  crmId: string
  leadId: string
  leadName: string
  actorId: string
}

export interface TaskEvent {
  crmId: string
  leadId: string
  title: string
  assigneeId: string
  actorId: string
}

@Injectable()
export class NotificationEvents {
  constructor(
    private readonly notifyUsers: NotifyUsers,
    @Inject(NOTIFICATION_SETTINGS_REPOSITORY) private readonly settings: NotificationSettingsRepository,
    @Inject(NOTIFICATION_DIRECTORY) private readonly directory: NotificationDirectory,
  ) {}

  async newLead({ crmId, leadId, leadName, actorId }: LeadEvent, sourceId?: string) {
    const { newLeadRecipients } = await this.settings.get(crmId)
    const userIds = newLeadRecipients ?? (await this.directory.defaultRecipientIds(crmId))
    await this.notifyUsers.execute({
      crmId,
      userIds,
      exceptUserId: actorId,
      type: 'new_lead',
      params: { leadName },
      link: leadLink(crmId, leadId),
      sourceId,
    })
  }

  async leadAssigned({ crmId, leadId, leadName, actorId }: LeadEvent, ownerId: string, sourceId?: string) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { leadName, actorName }
    await this.notifyUsers.execute({
      crmId,
      userIds: [ownerId],
      exceptUserId: actorId,
      type: 'lead_assigned',
      params,
      link: leadLink(crmId, leadId),
      sourceId,
    })
  }

  async taskAssigned({ crmId, leadId, title, assigneeId, actorId }: TaskEvent, sourceId?: string) {
    const actorName = (await this.directory.userName(actorId)) ?? ''
    const params = { title, actorName }
    await this.notifyUsers.execute({
      crmId,
      userIds: [assigneeId],
      exceptUserId: actorId,
      type: 'task_assigned',
      params,
      link: leadLink(crmId, leadId),
      sourceId,
    })
  }

  async taskDue({ crmId, title, assigneeId }: Omit<TaskEvent, 'actorId' | 'leadId'>, dueAt: Date) {
    const params = { title, dueAt: dueAt.toISOString() }
    await this.notifyUsers.execute({ crmId, userIds: [assigneeId], type: 'task_due', params, link: tasksLink(crmId) })
  }
}
