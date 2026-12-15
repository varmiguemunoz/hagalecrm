import { Module } from '@nestjs/common'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { ChangeMemberRole } from '@/modules/team/application/change-member-role'
import { InviteMember } from '@/modules/team/application/invite-member'
import { InviteMembers } from '@/modules/team/application/invite-members'
import { ListTeam } from '@/modules/team/application/list-team'
import { PreviewInvitation } from '@/modules/team/application/preview-invitation'
import { RemoveMember } from '@/modules/team/application/remove-member'
import { RevokeInvitation } from '@/modules/team/application/revoke-invitation'
import { SendInvitationEmail } from '@/modules/team/application/send-invitation-email'
import { InvitationEventsSubscriber } from '@/modules/team/adapters/invitation-events.subscriber'
import { InvitationMailer } from '@/modules/team/adapters/invitation-mailer.email'
import { INVITATION_EMAIL_SENDER } from '@/modules/team/ports/invitation-email-sender'
import { logInvitationFailure } from '@/modules/team/adapters/invitation-failure-reporter.logger'
import { INVITATION_FAILURE_REPORTER } from '@/modules/team/ports/invitation-failure-reporter'
import { OutboxInvitationNotifier } from '@/modules/team/adapters/invitation-notifier.outbox'
import { INVITATION_NOTIFIER } from '@/modules/team/ports/invitation-notifier'
import { CryptoInvitationTokens } from '@/modules/team/adapters/invitation-tokens.crypto'
import { INVITATION_TOKENS } from '@/modules/team/ports/invitation-token'
import { MongoInvitationRepository } from '@/modules/team/adapters/invitation.repository.mongo'
import { INVITATION_REPOSITORY } from '@/modules/team/ports/invitation.repository'
import { UserTeamDirectory } from '@/modules/team/adapters/team-directory.users'
import { TEAM_DIRECTORY } from '@/modules/team/ports/team-directory'
import { INVITATION_MODEL, InvitationSchema } from '@/modules/team/adapters/invitation.schema'
import { AgencyTeamController } from '@/modules/team/http/agency-team.controller'
import { CrmTeamController } from '@/modules/team/http/crm-team.controller'
import { InvitationsController } from '@/modules/team/http/invitations.controller'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'
import { AuthModule } from '@/modules/auth/auth.module'
import { MongooseModule } from '@nestjs/mongoose'

@Module({
  imports: [MongooseModule.forFeature([{ name: INVITATION_MODEL, schema: InvitationSchema }]), WorkspacesModule, AuthModule],
  controllers: [AgencyTeamController, CrmTeamController, InvitationsController],
  providers: [
    AcceptInvitation,
    ChangeMemberRole,
    InviteMember,
    InviteMembers,
    ListTeam,
    PreviewInvitation,
    RemoveMember,
    RevokeInvitation,
    SendInvitationEmail,
    InvitationEventsSubscriber,
    { provide: INVITATION_EMAIL_SENDER, useClass: InvitationMailer },
    { provide: INVITATION_FAILURE_REPORTER, useValue: logInvitationFailure },
    { provide: INVITATION_NOTIFIER, useClass: OutboxInvitationNotifier },
    { provide: INVITATION_TOKENS, useClass: CryptoInvitationTokens },
    { provide: INVITATION_REPOSITORY, useClass: MongoInvitationRepository },
    { provide: TEAM_DIRECTORY, useClass: UserTeamDirectory },
  ],
})
export class TeamModule {}
