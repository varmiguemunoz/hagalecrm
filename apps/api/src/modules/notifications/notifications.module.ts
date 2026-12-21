import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { NotificationSettingsController } from '@/modules/notifications/controllers/notification-settings.controller'
import { NotificationsController } from '@/modules/notifications/controllers/notifications.controller'
import { NotificationSettingsRepository } from '@/modules/notifications/repositories/notification-settings.repository'
import { NotificationRepository } from '@/modules/notifications/repositories/notification.repository'
import { NOTIFICATION_SETTINGS_MODEL, NotificationSettingsSchema } from '@/modules/notifications/schemas/notification-settings.schema'
import { NOTIFICATION_MODEL, NotificationSchema } from '@/modules/notifications/schemas/notification.schema'
import { CrmGuaranteesService } from '@/modules/notifications/services/crm-guarantees.service'
import { DueTasksService } from '@/modules/notifications/services/due-tasks.service'
import { LeadDetailsService } from '@/modules/notifications/services/lead-details.service'
import { NewLeadWhatsappService } from '@/modules/notifications/services/new-lead-whatsapp.service'
import { NotificationDeliveryService } from '@/modules/notifications/services/notification-delivery.service'
import { NotificationDirectoryService } from '@/modules/notifications/services/notification-directory.service'
import { NotificationEventsService } from '@/modules/notifications/services/notification-events.service'
import { NotificationMailerService } from '@/modules/notifications/services/notification-mailer.service'
import { NotificationSettingsService } from '@/modules/notifications/services/notification-settings.service'
import { NotificationsService } from '@/modules/notifications/services/notifications.service'
import { ReportMailerService } from '@/modules/notifications/services/report-mailer.service'
import { WeeklyReportService } from '@/modules/notifications/services/weekly-report.service'
import { NotificationEventsSubscriber } from '@/modules/notifications/subscribers/notification-events.subscriber'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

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
    NotificationRepository,
    NotificationSettingsRepository,
    NotificationDirectoryService,
    CrmGuaranteesService,
    LeadDetailsService,
    NotificationMailerService,
    ReportMailerService,
    NotificationDeliveryService,
    NotificationEventsService,
    NotificationsService,
    NotificationSettingsService,
    NewLeadWhatsappService,
    DueTasksService,
    WeeklyReportService,
    NotificationEventsSubscriber,
  ],
  exports: [DueTasksService, WeeklyReportService],
})
class NotificationsModule {}

export { NotificationsModule }
