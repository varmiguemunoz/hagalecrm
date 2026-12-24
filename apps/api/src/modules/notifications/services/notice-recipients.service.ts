import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import type { NotificationMessage } from '@/core/notifications/notification.types'
import { LeadDetailsService } from '@/modules/notifications/services/lead-details.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import type { Notice } from '@/modules/notifications/types/notification.types'

@Injectable()
class NoticeRecipientsService {
  constructor(
    private readonly directory: NotificationDirectoryService,
    private readonly leadDetails: LeadDetailsService,
  ) {}

  async messagesFor({ crmId, userIds, exceptUserId, type, params, link }: Notice): Promise<NotificationMessage[]> {
    const memberIds = new Set(await this.directory.crmMemberIds(crmId))
    const targets = [...new Set(userIds)].filter((userId) => userId !== exceptUserId && memberIds.has(userId))
    if (targets.length === 0) return []

    const crmName = await this.directory.crmName(crmId)
    const noticeParams = { ...params, crmName }
    const data = { ...noticeParams, link: `${env.FRONTEND_URL}${link}` }
    const contacts = new Map((await this.directory.recipients(targets)).map((recipient) => [recipient.userId, recipient]))

    return targets.map((userId) => ({
      recipient: { userId, email: contacts.get(userId)?.email ?? null, phone: contacts.get(userId)?.phone ?? null },
      inApp: { crmId, type, params: noticeParams, link },
      data,
    }))
  }

  async withLead(messages: NotificationMessage[], crmId: string, leadId: string) {
    if (!messages.some(({ recipient }) => recipient.email || recipient.phone)) return messages
    const lead = await this.leadDetails.find(crmId, leadId)
    return messages.map((message) => ({ ...message, data: { ...message.data, lead } }))
  }
}

export { NoticeRecipientsService }
