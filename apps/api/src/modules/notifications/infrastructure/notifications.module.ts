import { Module } from '@nestjs/common'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { ActivityPersistenceModule } from '@/modules/activities/infrastructure/activity-persistence.module'
import { LEAD_STATS, type LeadStats } from '@/modules/leads/domain/lead-stats'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { ManageNotificationSettings, MyNotifications } from '@/modules/notifications/application/notification-queries'
import { NotifyDueTasks, SendWeeklyReports } from '@/modules/notifications/application/scheduled-jobs'
import {
  NOTIFICATION_REPOSITORY,
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationRepository,
  type NotificationSettingsRepository,
} from '@/modules/notifications/domain/notification'
import { NOTIFICATION_DIRECTORY, type NotificationDirectory } from '@/modules/notifications/domain/notification-ports'
import { CRM_GUARANTEES, type CrmGuarantees, REPORT_MAILER, type ReportMailer } from '@/modules/notifications/domain/report-ports'
import { CRM_AGREEMENT_REPOSITORY, type CrmAgreementRepository } from '@/modules/organizations/domain/crm-agreement.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { EMAIL_SENDER, type EmailSender } from '@/shared/domain/email-sender'
import { env } from '@/shared/infrastructure/config/env'
import { AgreementCrmGuarantees } from './agreement.crm-guarantees'
import { EmailReportMailer } from './email-notification.mailers'
import { NotificationSettingsController, NotificationsController } from './http/notifications.controller'
import { NotificationsCoreModule } from './notifications-core.module'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [NotificationsCoreModule, ActivityPersistenceModule, LeadsModule, OrganizationsModule],
  controllers: [NotificationsController, NotificationSettingsController],
  providers: [
    { provide: REPORT_MAILER, inject: [EMAIL_SENDER], useFactory: (email: EmailSender) => new EmailReportMailer(email, env.FRONTEND_URL) },
    {
      provide: CRM_GUARANTEES,
      inject: [CRM_AGREEMENT_REPOSITORY],
      useFactory: (agreements: CrmAgreementRepository) => new AgreementCrmGuarantees(agreements),
    },
    {
      provide: MyNotifications,
      inject: [NOTIFICATION_REPOSITORY, UNIT_OF_WORK],
      useFactory: (notifications: NotificationRepository, unitOfWork: UnitOfWork) => new MyNotifications(notifications, unitOfWork),
    },
    {
      provide: ManageNotificationSettings,
      inject: [NOTIFICATION_SETTINGS_REPOSITORY, NOTIFICATION_DIRECTORY, UNIT_OF_WORK],
      useFactory: (settings: NotificationSettingsRepository, directory: NotificationDirectory, unitOfWork: UnitOfWork) =>
        new ManageNotificationSettings(settings, directory, unitOfWork),
    },
    {
      provide: NotifyDueTasks,
      inject: [NOTIFICATION_DIRECTORY, ACTIVITY_REPOSITORY, NotificationEvents],
      useFactory: (directory: NotificationDirectory, activities: ActivityRepository, events: NotificationEvents) =>
        new NotifyDueTasks(directory, activities, events),
    },
    {
      provide: SendWeeklyReports,
      inject: [NOTIFICATION_DIRECTORY, NOTIFICATION_SETTINGS_REPOSITORY, LEAD_STATS, CRM_GUARANTEES, REPORT_MAILER],
      useFactory: (
        directory: NotificationDirectory,
        settings: NotificationSettingsRepository,
        stats: LeadStats,
        guarantees: CrmGuarantees,
        mailer: ReportMailer,
      ) => new SendWeeklyReports({ directory, settings, stats, guarantees, mailer }),
    },
  ],
  exports: [NotifyDueTasks, SendWeeklyReports],
})
export class NotificationsModule {}
