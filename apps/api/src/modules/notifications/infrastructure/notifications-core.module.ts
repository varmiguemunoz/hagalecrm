import { Module, type OnModuleInit } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { TASK_NOTIFIER } from '@/modules/activities/domain/task-notifier'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { LEAD_NOTIFIER } from '@/modules/leads/domain/lead-notifier'
import { NotificationEvents } from '@/modules/notifications/application/notification-events'
import { NotifyUsers } from '@/modules/notifications/application/notify-users'
import {
  NOTIFICATION_REPOSITORY,
  NOTIFICATION_SETTINGS_REPOSITORY,
  type NotificationRepository,
  type NotificationSettingsRepository,
} from '@/modules/notifications/domain/notification'
import {
  NOTIFICATION_DIRECTORY,
  NOTIFICATION_MAILER,
  type NotificationDirectory,
  type NotificationMailer,
} from '@/modules/notifications/domain/notification-ports'
import { WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { OutboxHandlers } from '@/shared/application/outbox-processor'
import { EMAIL_SENDER, type EmailSender } from '@/shared/domain/email-sender'
import { EVENT_OUTBOX, type EventOutbox } from '@/shared/domain/event-outbox'
import { env } from '@/shared/infrastructure/config/env'
import { EmailNotificationMailer } from './email-notification.mailers'
import { handleNotificationEvents, OutboxLeadNotifier, OutboxTaskNotifier } from './notification.notifiers'
import { OrganizationNotificationDirectory } from './organization-notification.directory'
import {
  NOTIFICATION_MODEL,
  NOTIFICATION_SETTINGS_MODEL,
  NotificationSchema,
  NotificationSettingsSchema,
} from './persistence/notification.schemas'
import { MongoNotificationRepository, MongoNotificationSettingsRepository } from './persistence/mongo-notification.repositories'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: NOTIFICATION_MODEL, schema: NotificationSchema },
      { name: NOTIFICATION_SETTINGS_MODEL, schema: NotificationSettingsSchema },
    ]),
    OrganizationsModule,
    AuthModule,
  ],
  providers: [
    { provide: NOTIFICATION_REPOSITORY, useClass: MongoNotificationRepository },
    { provide: NOTIFICATION_SETTINGS_REPOSITORY, useClass: MongoNotificationSettingsRepository },
    {
      provide: NOTIFICATION_DIRECTORY,
      inject: [ORGANIZATION_REPOSITORY, WORKSPACE_MEMBERS, USER_REPOSITORY],
      useFactory: (organizations: OrganizationRepository, members: WorkspaceMembers, users: UserRepository) =>
        new OrganizationNotificationDirectory(organizations, members, users),
    },
    {
      provide: NOTIFICATION_MAILER,
      inject: [EMAIL_SENDER],
      useFactory: (email: EmailSender) => new EmailNotificationMailer(email, env.FRONTEND_URL),
    },
    {
      provide: NotifyUsers,
      inject: [NOTIFICATION_REPOSITORY, NOTIFICATION_DIRECTORY, NOTIFICATION_MAILER],
      useFactory: (notifications: NotificationRepository, directory: NotificationDirectory, mailer: NotificationMailer) =>
        new NotifyUsers(notifications, directory, mailer),
    },
    {
      provide: NotificationEvents,
      inject: [NotifyUsers, NOTIFICATION_SETTINGS_REPOSITORY, NOTIFICATION_DIRECTORY],
      useFactory: (notifyUsers: NotifyUsers, settings: NotificationSettingsRepository, directory: NotificationDirectory) =>
        new NotificationEvents(notifyUsers, settings, directory),
    },
    { provide: LEAD_NOTIFIER, inject: [EVENT_OUTBOX], useFactory: (outbox: EventOutbox) => new OutboxLeadNotifier(outbox) },
    { provide: TASK_NOTIFIER, inject: [EVENT_OUTBOX], useFactory: (outbox: EventOutbox) => new OutboxTaskNotifier(outbox) },
  ],
  exports: [
    NOTIFICATION_REPOSITORY,
    NOTIFICATION_SETTINGS_REPOSITORY,
    NOTIFICATION_DIRECTORY,
    NotificationEvents,
    LEAD_NOTIFIER,
    TASK_NOTIFIER,
  ],
})
export class NotificationsCoreModule implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly events: NotificationEvents,
  ) {}

  onModuleInit() {
    handleNotificationEvents(this.handlers, this.events)
  }
}
