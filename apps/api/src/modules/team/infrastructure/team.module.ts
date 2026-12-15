import { Inject, Logger, Module, type OnModuleInit } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import { WORKSPACE_MEMBERS, type WorkspaceMembers } from '@/modules/organizations/domain/workspace-members'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { ChangeMemberRole } from '@/modules/team/application/change-member-role'
import { InviteMember } from '@/modules/team/application/invite-member'
import { InviteMembers } from '@/modules/team/application/invite-members'
import { ListTeam } from '@/modules/team/application/list-team'
import { PreviewInvitation } from '@/modules/team/application/preview-invitation'
import { RemoveMember } from '@/modules/team/application/remove-member'
import { RevokeInvitation } from '@/modules/team/application/revoke-invitation'
import { SendInvitationEmail } from '@/modules/team/application/send-invitation-email'
import { INVITATION_NOTIFIER, type InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/domain/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/domain/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory } from '@/modules/team/domain/team-directory'
import { OutboxHandlers } from '@/shared/application/outbox-processor'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { EVENT_OUTBOX, type EventOutbox } from '@/shared/domain/event-outbox'
import { EMAIL_SENDER, type EmailSender } from '@/shared/domain/email-sender'
import { env } from '@/shared/infrastructure/config/env'
import { CryptoInvitationTokens } from './crypto-invitation.tokens'
import { InvitationMailer } from './invitation.mailer'
import { handleInvitationEvents, OutboxInvitationNotifier } from './outbox-invitation.notifier'
import { AgencyTeamController } from './http/agency-team.controller'
import { CrmTeamController } from './http/crm-team.controller'
import { InvitationsController } from './http/invitations.controller'
import { INVITATION_MODEL, InvitationSchema } from './persistence/invitation.schema'
import { MongoInvitationRepository } from './persistence/mongo-invitation.repository'

const invitationLogger = new Logger('Invitations')

function reportInvitationFailure(email: string, error: unknown) {
  invitationLogger.error(`Could not invite ${email}`, error instanceof Error ? error.stack : String(error))
}
import { UserTeamDirectory } from './user-team.directory'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'

@Module({
  imports: [MongooseModule.forFeature([{ name: INVITATION_MODEL, schema: InvitationSchema }]), OrganizationsModule, AuthModule],
  controllers: [AgencyTeamController, CrmTeamController, InvitationsController],
  providers: [
    { provide: INVITATION_REPOSITORY, useClass: MongoInvitationRepository },
    { provide: INVITATION_TOKENS, useClass: CryptoInvitationTokens },
    {
      provide: INVITATION_NOTIFIER,
      inject: [EVENT_OUTBOX],
      useFactory: (outbox: EventOutbox) => new OutboxInvitationNotifier(outbox),
    },
    {
      provide: TEAM_DIRECTORY,
      inject: [USER_REPOSITORY, EnsureUser],
      useFactory: (users: UserRepository, ensureUser: EnsureUser) => new UserTeamDirectory(users, ensureUser),
    },
    {
      provide: InviteMember,
      inject: [WORKSPACE_MEMBERS, INVITATION_REPOSITORY, INVITATION_TOKENS, INVITATION_NOTIFIER, TEAM_DIRECTORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (
        members: WorkspaceMembers,
        invitations: InvitationRepository,
        tokens: InvitationTokens,
        notifier: InvitationNotifier,
        directory: TeamDirectory,
        auditLog: AuditLog,
        unitOfWork: UnitOfWork,
      ) => new InviteMember({ members, invitations, tokens, notifier, directory, auditLog, unitOfWork }),
    },
    {
      provide: InviteMembers,
      inject: [InviteMember],
      useFactory: (inviteMember: InviteMember) => new InviteMembers(inviteMember, reportInvitationFailure),
    },
    {
      provide: ListTeam,
      inject: [WORKSPACE_MEMBERS, INVITATION_REPOSITORY, TEAM_DIRECTORY],
      useFactory: (members: WorkspaceMembers, invitations: InvitationRepository, directory: TeamDirectory) =>
        new ListTeam(members, invitations, directory),
    },
    {
      provide: ChangeMemberRole,
      inject: [MEMBERSHIP_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (memberships: MembershipRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new ChangeMemberRole(memberships, auditLog, unitOfWork),
    },
    {
      provide: RemoveMember,
      inject: [MEMBERSHIP_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (memberships: MembershipRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new RemoveMember(memberships, auditLog, unitOfWork),
    },
    {
      provide: RevokeInvitation,
      inject: [INVITATION_REPOSITORY, AUDIT_LOG, UNIT_OF_WORK],
      useFactory: (invitations: InvitationRepository, auditLog: AuditLog, unitOfWork: UnitOfWork) =>
        new RevokeInvitation(invitations, auditLog, unitOfWork),
    },
    {
      provide: PreviewInvitation,
      inject: [INVITATION_REPOSITORY, INVITATION_TOKENS, ORGANIZATION_REPOSITORY, TEAM_DIRECTORY],
      useFactory: (
        invitations: InvitationRepository,
        tokens: InvitationTokens,
        organizations: OrganizationRepository,
        directory: TeamDirectory,
      ) => new PreviewInvitation(invitations, tokens, organizations, directory),
    },
    {
      provide: AcceptInvitation,
      inject: [
        INVITATION_REPOSITORY,
        INVITATION_TOKENS,
        ORGANIZATION_REPOSITORY,
        MEMBERSHIP_REPOSITORY,
        TEAM_DIRECTORY,
        AUDIT_LOG,
        UNIT_OF_WORK,
      ],
      useFactory: (
        invitations: InvitationRepository,
        tokens: InvitationTokens,
        organizations: OrganizationRepository,
        memberships: MembershipRepository,
        directory: TeamDirectory,
        auditLog: AuditLog,
        unitOfWork: UnitOfWork,
      ) => new AcceptInvitation({ invitations, tokens, organizations, memberships, directory, auditLog, unitOfWork }),
    },
  ],
})
export class TeamModule implements OnModuleInit {
  constructor(
    private readonly handlers: OutboxHandlers,
    @Inject(EMAIL_SENDER) private readonly emailSender: EmailSender,
    @Inject(INVITATION_REPOSITORY) private readonly invitations: InvitationRepository,
    @Inject(INVITATION_TOKENS) private readonly tokens: InvitationTokens,
  ) {}

  onModuleInit() {
    const mailer = new InvitationMailer(this.emailSender, env.FRONTEND_URL)
    handleInvitationEvents(this.handlers, new SendInvitationEmail(this.invitations, this.tokens, mailer))
  }
}
