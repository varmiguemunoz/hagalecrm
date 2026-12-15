import { Module } from '@nestjs/common'
import { ManageNotificationSettings } from '@/modules/notifications/application/manage-notification-settings'
import { MyNotifications } from '@/modules/notifications/application/my-notifications'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { NotifyDueTasks } from '@/modules/notifications/application/notify-due-tasks'
import { NotifyUsers } from '@/modules/notifications/application/notify-users'
import { SendNewLeadWhatsapp } from '@/modules/notifications/application/send-new-lead-whatsapp'
import { SendWeeklyReports } from '@/modules/notifications/application/send-weekly-reports'
import { RepositoryLeadDetails } from '@/modules/notifications/adapters/lead-details.leads'
import { LEAD_DETAILS } from '@/modules/notifications/ports/lead-details'
import { WhatsappNewLeadMessenger } from '@/modules/notifications/adapters/new-lead-messenger.whatsapp'
import { NEW_LEAD_MESSENGER } from '@/modules/notifications/ports/new-lead-messenger'
import { OutboxNewLeadWhatsappQueue } from '@/modules/notifications/adapters/new-lead-whatsapp-queue.outbox'
import { NEW_LEAD_WHATSAPP_QUEUE } from '@/modules/notifications/ports/new-lead-whatsapp-queue'
import { AgreementCrmGuarantees } from '@/modules/notifications/adapters/crm-guarantees.agreements'
import { CRM_GUARANTEES } from '@/modules/notifications/ports/crm-guarantees'
import { OrganizationNotificationDirectory } from '@/modules/notifications/adapters/notification-directory.workspaces'
import { NOTIFICATION_DIRECTORY } from '@/modules/notifications/ports/notification-directory'
import { NotificationEventsSubscriber } from '@/modules/notifications/adapters/notification-events.subscriber'
import { EmailNotificationMailer } from '@/modules/notifications/adapters/notification-mailer.email'
import { NOTIFICATION_MAILER } from '@/modules/notifications/ports/notification-mailer'
import { MongoNotificationSettingsRepository } from '@/modules/notifications/adapters/notification-settings.repository.mongo'
import { NOTIFICATION_SETTINGS_REPOSITORY } from '@/modules/notifications/ports/notification-settings.repository'
import { MongoNotificationRepository } from '@/modules/notifications/adapters/notification.repository.mongo'
import { NOTIFICATION_REPOSITORY } from '@/modules/notifications/ports/notification.repository'
import { EmailReportMailer } from '@/modules/notifications/adapters/report-mailer.email'
import { REPORT_MAILER } from '@/modules/notifications/ports/report-mailer'
import {
  NOTIFICATION_MODEL,
  NOTIFICATION_SETTINGS_MODEL,
  NotificationSchema,
  NotificationSettingsSchema,
} from '@/modules/notifications/adapters/notification.schemas'
import { NotificationSettingsController } from '@/modules/notifications/http/notification-settings.controller'
import { NotificationsController } from '@/modules/notifications/http/notifications.controller'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { MongooseModule } from '@nestjs/mongoose'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NOTIFICATION_MODEL, schema: NotificationSchema },
      { name: NOTIFICATION_SETTINGS_MODEL, schema: NotificationSettingsSchema },
    ]),
    ActivityStoreModule,
    LeadsModule,
    WorkspacesModule,
    AuthModule,
  ],
  controllers: [NotificationSettingsController, NotificationsController],
  providers: [
    ManageNotificationSettings,
    MyNotifications,
    NotificationEvents,
    NotifyDueTasks,
    NotifyUsers,
    SendNewLeadWhatsapp,
    SendWeeklyReports,
    { provide: CRM_GUARANTEES, useClass: AgreementCrmGuarantees },
    { provide: LEAD_DETAILS, useClass: RepositoryLeadDetails },
    { provide: NEW_LEAD_MESSENGER, useClass: WhatsappNewLeadMessenger },
    { provide: NEW_LEAD_WHATSAPP_QUEUE, useClass: OutboxNewLeadWhatsappQueue },
    { provide: NOTIFICATION_DIRECTORY, useClass: OrganizationNotificationDirectory },
    NotificationEventsSubscriber,
    { provide: NOTIFICATION_MAILER, useClass: EmailNotificationMailer },
    { provide: NOTIFICATION_SETTINGS_REPOSITORY, useClass: MongoNotificationSettingsRepository },
    { provide: NOTIFICATION_REPOSITORY, useClass: MongoNotificationRepository },
    { provide: REPORT_MAILER, useClass: EmailReportMailer },
  ],
  exports: [NotifyDueTasks, SendWeeklyReports],
})
export class NotificationsModule {}
