import { Module } from '@nestjs/common'
import { DeleteActivity } from '@/modules/activities/application/delete-activity'
import { DescribeActivity } from '@/modules/activities/application/describe-activity'
import { ListLeadActivities } from '@/modules/activities/application/list-lead-activities'
import { ListRecentActivity } from '@/modules/activities/application/list-recent-activity'
import { ListTasks } from '@/modules/activities/application/list-tasks'
import { LogActivity } from '@/modules/activities/application/log-activity'
import { UpdateActivity } from '@/modules/activities/application/update-activity'
import { LeadActivityDirectory } from '@/modules/activities/adapters/activity-directory.leads'
import { ACTIVITY_DIRECTORY } from '@/modules/activities/ports/activity-directory'
import { OutboxTaskNotifier } from '@/modules/activities/adapters/task-notifier.outbox'
import { TASK_NOTIFIER } from '@/modules/activities/ports/task-notifier'
import { ActivitiesController } from '@/modules/activities/http/activities.controller'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [ActivityStoreModule, LeadsModule, AuthModule, WorkspacesModule],
  controllers: [ActivitiesController],
  providers: [
    DeleteActivity,
    DescribeActivity,
    ListLeadActivities,
    ListRecentActivity,
    ListTasks,
    LogActivity,
    UpdateActivity,
    { provide: ACTIVITY_DIRECTORY, useClass: LeadActivityDirectory },
    { provide: TASK_NOTIFIER, useClass: OutboxTaskNotifier },
  ],
})
export class ActivitiesModule {}
