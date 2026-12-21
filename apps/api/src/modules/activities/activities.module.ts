import { Module } from '@nestjs/common'
import { ActivityStoreModule } from '@/modules/activities/activity-store.module'
import { ActivitiesController } from '@/modules/activities/controllers/activities.controller'
import { ActivitiesService } from '@/modules/activities/services/activities.service'
import { ActivityDirectoryService } from '@/modules/activities/services/activity-directory.service'
import { TaskNotifierService } from '@/modules/activities/services/task-notifier.service'
import { TasksService } from '@/modules/activities/services/tasks.service'
import { AuthModule } from '@/modules/auth/auth.module'
import { LeadsModule } from '@/modules/leads/leads.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [ActivityStoreModule, LeadsModule, AuthModule, WorkspacesModule],
  controllers: [ActivitiesController],
  providers: [ActivitiesService, TasksService, ActivityDirectoryService, TaskNotifierService],
})
class ActivitiesModule {}

export { ActivitiesModule }
