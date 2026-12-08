import { Module } from '@nestjs/common'
import {
  DescribeActivity,
  ListActivitiesOfLeads,
  ListLeadActivities,
  ListMyTasks,
  ListRecentActivity,
} from '@/modules/activities/application/activity-queries'
import { DeleteActivity, UpdateActivity } from '@/modules/activities/application/change-activity'
import { LogActivity } from '@/modules/activities/application/log-activity'
import { ACTIVITY_DIRECTORY, type ActivityDirectory } from '@/modules/activities/domain/activity-directory'
import { ACTIVITY_REPOSITORY, type ActivityRepository } from '@/modules/activities/domain/activity.repository'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { CRM_PEOPLE, type CrmPeople } from '@/modules/leads/domain/crm-people'
import { LEAD_REPOSITORY, type LeadRepository } from '@/modules/leads/domain/lead.repository'
import { LeadsModule } from '@/modules/leads/infrastructure/leads.module'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { ActivityPersistenceModule } from './activity-persistence.module'
import { TASK_NOTIFIER, type TaskNotifier } from '@/modules/activities/domain/task-notifier'
import { NotificationsCoreModule } from '@/modules/notifications/infrastructure/notifications-core.module'
import { ActivitiesController } from './http/activities.controller'
import { LeadActivityDirectory } from './lead-activity.directory'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

const withRepositoryAndDirectory = [ACTIVITY_REPOSITORY, ACTIVITY_DIRECTORY]

@Module({
  imports: [ActivityPersistenceModule, LeadsModule, AuthModule, OrganizationsModule, NotificationsCoreModule],
  controllers: [ActivitiesController],
  providers: [
    {
      provide: ACTIVITY_DIRECTORY,
      inject: [LEAD_REPOSITORY, CRM_PEOPLE, USER_REPOSITORY],
      useFactory: (leads: LeadRepository, people: CrmPeople, users: UserRepository) => new LeadActivityDirectory(leads, people, users),
    },
    {
      provide: LogActivity,
      inject: [...withRepositoryAndDirectory, TASK_NOTIFIER, UNIT_OF_WORK],
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory, notifier: TaskNotifier, unitOfWork: UnitOfWork) =>
        new LogActivity(activities, directory, notifier, unitOfWork),
    },
    {
      provide: UpdateActivity,
      inject: [...withRepositoryAndDirectory, TASK_NOTIFIER, UNIT_OF_WORK],
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory, notifier: TaskNotifier, unitOfWork: UnitOfWork) =>
        new UpdateActivity(activities, directory, notifier, unitOfWork),
    },
    {
      provide: ListLeadActivities,
      inject: withRepositoryAndDirectory,
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory) => new ListLeadActivities(activities, directory),
    },
    {
      provide: ListActivitiesOfLeads,
      inject: withRepositoryAndDirectory,
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory) => new ListActivitiesOfLeads(activities, directory),
    },
    {
      provide: ListRecentActivity,
      inject: withRepositoryAndDirectory,
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory) => new ListRecentActivity(activities, directory),
    },
    {
      provide: ListMyTasks,
      inject: withRepositoryAndDirectory,
      useFactory: (activities: ActivityRepository, directory: ActivityDirectory) => new ListMyTasks(activities, directory),
    },
    {
      provide: DeleteActivity,
      inject: [ACTIVITY_REPOSITORY, UNIT_OF_WORK],
      useFactory: (activities: ActivityRepository, unitOfWork: UnitOfWork) => new DeleteActivity(activities, unitOfWork),
    },
    {
      provide: DescribeActivity,
      inject: [ACTIVITY_DIRECTORY],
      useFactory: (directory: ActivityDirectory) => new DescribeActivity(directory),
    },
  ],
})
export class ActivitiesModule {}
