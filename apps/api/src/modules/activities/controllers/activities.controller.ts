import {
  type Activity,
  type ActivityTimeline,
  type ActivityTimelineQuery,
  activityTimelineQuerySchema,
  can,
  type CreateActivity,
  createActivitySchema,
  ALL_TASKS,
  MY_TASKS,
  type TaskListQuery,
  taskListQuerySchema,
  UNASSIGNED_TASKS,
  type TaskPage,
  type UpdateActivity as UpdateActivityBody,
  updateActivitySchema,
  activitySchema,
  activityTimelineSchema,
  taskPageSchema,
} from '@hagalecrm/shared'
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { ActivitiesService } from '@/modules/activities/services/activities.service'
import { TasksService } from '@/modules/activities/services/tasks.service'
import type { ActivityInput } from '@/modules/activities/types/activity.types'
import { CurrentCrmAccess, RequirePermission, type CrmRequestAccess, CrmRoute } from '@/modules/workspaces'
import { CurrentUserId } from '@/core/http/auth.decorators'
import { toActivityResponse } from '@/modules/activities/responses/activity.response'

function toInput(body: CreateActivity): ActivityInput {
  if (body.type === 'task') return { ...body, dueAt: new Date(body.dueAt) }
  return body
}

function assigneeOf(assignee: string, userId: string) {
  if (assignee === MY_TASKS) return userId
  if (assignee === ALL_TASKS) return undefined
  if (assignee === UNASSIGNED_TASKS) return null
  return assignee
}

@CrmRoute()
@RequirePermission('crm:read')
@ApiTags('Activities')
@Controller('crms/:crmId')
class ActivitiesController {
  constructor(
    private readonly activities: ActivitiesService,
    private readonly tasksService: TasksService,
  ) {}

  @ApiContract({ summary: 'List the timeline of a lead', response: activityTimelineSchema })
  @Get('leads/:leadId/activities')
  async timeline(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Param('leadId') leadId: string,
    @Query({ schema: activityTimelineQuerySchema }) query: ActivityTimelineQuery,
  ): Promise<ActivityTimeline> {
    const { items, nextCursor } = await this.activities.listForLead(access.organization.id, leadId, query)
    return { items: items.map(toActivityResponse), nextCursor }
  }

  @ApiContract({ summary: 'List the latest activity of a CRM', response: activityTimelineSchema })
  @Get('activities/recent')
  async recent(
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: activityTimelineQuerySchema }) query: ActivityTimelineQuery,
  ): Promise<ActivityTimeline> {
    const { items, nextCursor } = await this.activities.listRecent(access.organization.id, query)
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
    const activity = await this.activities.log({ crmId, leadId, actorId, input: toInput(body) })
    return toActivityResponse(await this.activities.describe(crmId, activity))
  }

  @ApiContract({
    summary: 'Update a note, call or task',
    description: 'Only the author can edit it. The assignee of a task can also complete it.',
    response: activitySchema,
  })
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
    const activity = await this.activities.update({ crmId, activityId, actorId: userId, edits })
    return toActivityResponse(await this.activities.describe(crmId, activity))
  }

  @ApiContract({ summary: 'Delete a note, call or task', description: 'Only the author can delete it.' })
  @Delete('activities/:activityId')
  @HttpCode(204)
  async remove(@CurrentUserId() userId: string, @CurrentCrmAccess() access: CrmRequestAccess, @Param('activityId') activityId: string) {
    await this.activities.delete(access.organization.id, activityId, userId)
  }

  @ApiContract({
    summary: 'List the tasks of a CRM',
    description: 'Sellers only see their own tasks. Admins can filter by assignee: me, all, unassigned or a user id.',
    response: taskPageSchema,
  })
  @Get('tasks')
  async tasks(
    @CurrentUserId() userId: string,
    @CurrentCrmAccess() access: CrmRequestAccess,
    @Query({ schema: taskListQuerySchema }) query: TaskListQuery,
  ): Promise<TaskPage> {
    const { assignee, ...page } = query
    const viewer = { userId, canSeeAll: can(access.role, 'crm:tasks:read_all') }
    const { items, total } = await this.tasksService.list(access.organization.id, viewer, {
      ...page,
      assigneeId: assigneeOf(assignee, userId),
    })
    return { items: items.map(toActivityResponse), page: query.page, pageSize: query.pageSize, total }
  }
}

export { ActivitiesController }
