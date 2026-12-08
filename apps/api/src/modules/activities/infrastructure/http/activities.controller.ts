import {
  type Activity,
  type ActivityTimeline,
  type ActivityTimelineQuery,
  activityTimelineQuerySchema,
  can,
  type CreateActivity,
  type LeadsTimelineQuery,
  leadsTimelineQuerySchema,
  createActivitySchema,
  type MyTasksQuery,
  myTasksQuerySchema,
  type TaskPage,
  type UpdateActivity as UpdateActivityBody,
  updateActivitySchema,
  activitySchema,
  activityTimelineSchema,
  taskPageSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import {
  DescribeActivity,
  ListActivitiesOfLeads,
  ListLeadActivities,
  ListMyTasks,
  ListRecentActivity,
} from '@/modules/activities/application/activity-queries'
import { type ActivityInput, LogActivity } from '@/modules/activities/application/log-activity'
import { DeleteActivity, UpdateActivity } from '@/modules/activities/application/change-activity'
import type { ActivityActor } from '@/modules/activities/domain/activity-rules'
import { CurrentCrmAccess } from '@/modules/organizations/infrastructure/http/access/current-access.decorators'
import { RequirePermission } from '@/modules/organizations/infrastructure/http/access/permission.guard'
import type { CrmRequestAccess } from '@/modules/organizations/infrastructure/http/access/workspace-request'
import { CrmRoute } from '@/modules/organizations/infrastructure/http/access/workspace-routes'
import { CurrentUserId } from '@/shared/infrastructure/http/auth.decorators'
import { toActivityResponse } from './activity.presenter'

function toInput(body: CreateActivity): ActivityInput {
  if (body.type === 'task') return { ...body, dueAt: new Date(body.dueAt) }
  return body
}

function actorOf(userId: string, access: CrmRequestAccess): ActivityActor {
  return { userId, canManageAll: can(access.role, 'crm:leads:delete') }
}

@CrmRoute()
@RequirePermission('crm:read')
@ApiTags('Activities')
@Controller('crms/:crmId')
export class ActivitiesController {
  constructor(
    private readonly logActivity: LogActivity,
    private readonly updateActivity: UpdateActivity,
    private readonly deleteActivity: DeleteActivity,
    private readonly describeActivity: DescribeActivity,
    private readonly listLeadActivities: ListLeadActivities,
    private readonly listMyTasks: ListMyTasks,
    private readonly listActivitiesOfLeads: ListActivitiesOfLeads,
    private readonly listRecentActivity: ListRecentActivity,
  ) {}

  @ApiContract({ summary: 'List the timeline of a lead', response: activityTimelineSchema })
  @Get('leads/:leadId/activities')
  async timeline(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Query({ schema: activityTimelineQuerySchema }) query: ActivityTimelineQuery,
  ): Promise<ActivityTimeline> {
    const { items, nextCursor } = await this.listLeadActivities.execute(access.organization.id, leadId, query)
    return { items: items.map(toActivityResponse), nextCursor }
  }

  @ApiContract({ summary: 'List the activity of the leads of a CRM', response: activityTimelineSchema })
  @Get('activities')
  async leadsTimeline(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: leadsTimelineQuerySchema }) query: LeadsTimelineQuery,
  ): Promise<ActivityTimeline> {
    const { items, nextCursor } = await this.listActivitiesOfLeads.execute(access.organization.id, query.leadIds, query)
    return { items: items.map(toActivityResponse), nextCursor }
  }

  @ApiContract({ summary: 'List the latest activity of a CRM', response: activityTimelineSchema })
  @Get('activities/recent')
  async recent(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: activityTimelineQuerySchema }) query: ActivityTimelineQuery,
  ): Promise<ActivityTimeline> {
    const { items, nextCursor } = await this.listRecentActivity.execute(access.organization.id, query)
    return { items: items.map(toActivityResponse), nextCursor }
  }

  @ApiContract({ summary: 'Add a note, call or task to a lead', response: activitySchema })
  @Post('leads/:leadId/activities')
  async create(
    @CurrentUserId() actorId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Body({ schema: createActivitySchema }) body: CreateActivity,
  ): Promise<Activity> {
    const crmId = access.organization.id
    const activity = await this.logActivity.execute({ crmId, leadId, actorId, input: toInput(body) })
    return toActivityResponse(await this.describeActivity.execute(crmId, activity))
  }

  @ApiContract({ summary: 'Update a note, call or task', response: activitySchema })
  @Patch('activities/:activityId')
  async update(
    @CurrentUserId() userId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('activityId') activityId: string,
    @Body({ schema: updateActivitySchema }) body: UpdateActivityBody,
  ): Promise<Activity> {
    const crmId = access.organization.id
    const { dueAt, ...rest } = body
    const edits = dueAt === undefined ? rest : { ...rest, dueAt: new Date(dueAt) }
    const activity = await this.updateActivity.execute({ crmId, activityId, actor: actorOf(userId, access), edits })
    return toActivityResponse(await this.describeActivity.execute(crmId, activity))
  }

  @ApiContract({ summary: 'Delete a note, call or task' })
  @Delete('activities/:activityId')
  @HttpCode(204)
  async remove(@CurrentUserId() userId: string, @CurrentCrmAccess() access: CrmRequestAccess, @Param('activityId') activityId: string) {
    await this.deleteActivity.execute(access.organization.id, activityId, actorOf(userId, access))
  }

  @ApiContract({ summary: 'List the tasks assigned to me', response: taskPageSchema })
  @Get('my-tasks')
  async myTasks(
    @CurrentUserId() userId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: myTasksQuerySchema }) query: MyTasksQuery,
  ): Promise<TaskPage> {
    const { items, total } = await this.listMyTasks.execute(access.organization.id, { ...query, assigneeId: userId })
    return { items: items.map(toActivityResponse), page: query.page, pageSize: query.pageSize, total }
  }
}
