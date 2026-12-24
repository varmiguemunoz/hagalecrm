import { Injectable, type OnModuleInit } from '@nestjs/common'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { CRM_EVENTS, type DeletedCrm } from '@/modules/workspaces'

@Injectable()
class TeamCrmEventsSubscriber implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    private readonly invitations: InvitationRepository,
  ) {}

  onModuleInit() {
    this.handlers.on<DeletedCrm>(CRM_EVENTS.deleted, ({ crmId }) => this.invitations.deleteAllOfOrganization(crmId))
  }
}

export { TeamCrmEventsSubscriber }
