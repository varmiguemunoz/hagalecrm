import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { AuthModule } from '@/modules/auth/auth.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { AgencyTeamController } from '@/modules/team/controllers/agency-team.controller'
import { CrmTeamController } from '@/modules/team/controllers/crm-team.controller'
import { InvitationsController } from '@/modules/team/controllers/invitations.controller'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { INVITATION_MODEL, InvitationSchema } from '@/modules/team/schemas/invitation.schema'
import { InvitationAcceptanceService } from '@/modules/team/services/invitation-acceptance.service'
import { InvitationDeliveryService } from '@/modules/team/services/invitation-delivery.service'
import { InvitationFailureReporterService } from '@/modules/team/services/invitation-failure-reporter.service'
import { InvitationMailerService } from '@/modules/team/services/invitation-mailer.service'
import { InvitationTokensService } from '@/modules/team/services/invitation-tokens.service'
import { InvitationsService } from '@/modules/team/services/invitations.service'
import { TeamDirectoryService } from '@/modules/team/services/team-directory.service'
import { TeamMembersService } from '@/modules/team/services/team-members.service'
import { InvitationEventsSubscriber } from '@/modules/team/subscribers/invitation-events.subscriber'

@Module({
  imports: [MongooseModule.forFeature([{ name: INVITATION_MODEL, schema: InvitationSchema }]), WorkspacesModule, AuthModule],
  controllers: [AgencyTeamController, CrmTeamController, InvitationsController],
  providers: [
    InvitationRepository,
    InvitationTokensService,
    InvitationFailureReporterService,
    InvitationMailerService,
    InvitationDeliveryService,
    InvitationsService,
    InvitationAcceptanceService,
    TeamDirectoryService,
    TeamMembersService,
    InvitationEventsSubscriber,
  ],
})
class TeamModule {}

export { TeamModule }
