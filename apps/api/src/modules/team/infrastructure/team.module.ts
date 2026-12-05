import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import { USER_REPOSITORY, type UserRepository } from '@/modules/auth/domain/user.repository'
import { AuthModule } from '@/modules/auth/infrastructure/auth.module'
import { MEMBERSHIP_REPOSITORY, type MembershipRepository } from '@/modules/organizations/domain/membership.repository'
import { ORGANIZATION_REPOSITORY, type OrganizationRepository } from '@/modules/organizations/domain/organization.repository'
import { OrganizationsModule } from '@/modules/organizations/infrastructure/organizations.module'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { ChangeMemberRole } from '@/modules/team/application/change-member-role'
import { InviteMember } from '@/modules/team/application/invite-member'
import { ListTeam } from '@/modules/team/application/list-team'
import { PreviewInvitation } from '@/modules/team/application/preview-invitation'
import { RemoveMember } from '@/modules/team/application/remove-member'
import { RevokeInvitation } from '@/modules/team/application/revoke-invitation'
import { INVITATION_NOTIFIER, type InvitationNotifier } from '@/modules/team/domain/invitation-notifier'
import { INVITATION_TOKENS, type InvitationTokens } from '@/modules/team/domain/invitation-token'
import { INVITATION_REPOSITORY, type InvitationRepository } from '@/modules/team/domain/invitation.repository'
import { TEAM_DIRECTORY, type TeamDirectory } from '@/modules/team/domain/team-directory'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { EMAIL_SENDER, type EmailSender } from '@/shared/domain/email-sender'
import { env } from '@/shared/infrastructure/config/env'
import { CryptoInvitationTokens } from './crypto-invitation.tokens'
import { EmailInvitationNotifier } from './email-invitation.notifier'
import { AgencyTeamController } from './http/agency-team.controller'
import { CrmTeamController } from './http/crm-team.controller'
import { InvitationsController } from './http/invitations.controller'
import { INVITATION_MODEL, InvitationSchema } from './persistence/invitation.schema'
import { MongoInvitationRepository } from './persistence/mongo-invitation.repository'
import { UserTeamDirectory } from './user-team.directory'

@Module({
  imports: [MongooseModule.forFeature([{ name: INVITATION_MODEL, schema: InvitationSchema }]), OrganizationsModule, AuthModule],
  controllers: [AgencyTeamController, CrmTeamController, InvitationsController],
  providers: [
    { provide: INVITATION_REPOSITORY, useClass: MongoInvitationRepository },
    { provide: INVITATION_TOKENS, useClass: CryptoInvitationTokens },
    {
      provide: INVITATION_NOTIFIER,
      inject: [EMAIL_SENDER],
      useFactory: (emailSender: EmailSender) => new EmailInvitationNotifier(emailSender, env.FRONTEND_URL),
    },
    {
      provide: TEAM_DIRECTORY,
      inject: [USER_REPOSITORY, EnsureUser],
      useFactory: (users: UserRepository, ensureUser: EnsureUser) => new UserTeamDirectory(users, ensureUser),
    },
    {
      provide: InviteMember,
      inject: [MEMBERSHIP_REPOSITORY, INVITATION_REPOSITORY, INVITATION_TOKENS, INVITATION_NOTIFIER, TEAM_DIRECTORY, AUDIT_LOG],
      useFactory: (
        memberships: MembershipRepository,
        invitations: InvitationRepository,
        tokens: InvitationTokens,
        notifier: InvitationNotifier,
        directory: TeamDirectory,
        auditLog: AuditLog,
      ) => new InviteMember({ memberships, invitations, tokens, notifier, directory, auditLog }),
    },
    {
      provide: ListTeam,
      inject: [MEMBERSHIP_REPOSITORY, INVITATION_REPOSITORY, TEAM_DIRECTORY],
      useFactory: (memberships: MembershipRepository, invitations: InvitationRepository, directory: TeamDirectory) =>
        new ListTeam(memberships, invitations, directory),
    },
    {
      provide: ChangeMemberRole,
      inject: [MEMBERSHIP_REPOSITORY, AUDIT_LOG],
      useFactory: (memberships: MembershipRepository, auditLog: AuditLog) => new ChangeMemberRole(memberships, auditLog),
    },
    {
      provide: RemoveMember,
      inject: [MEMBERSHIP_REPOSITORY, AUDIT_LOG],
      useFactory: (memberships: MembershipRepository, auditLog: AuditLog) => new RemoveMember(memberships, auditLog),
    },
    {
      provide: RevokeInvitation,
      inject: [INVITATION_REPOSITORY, AUDIT_LOG],
      useFactory: (invitations: InvitationRepository, auditLog: AuditLog) => new RevokeInvitation(invitations, auditLog),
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
      inject: [INVITATION_REPOSITORY, INVITATION_TOKENS, ORGANIZATION_REPOSITORY, MEMBERSHIP_REPOSITORY, TEAM_DIRECTORY, AUDIT_LOG],
      useFactory: (
        invitations: InvitationRepository,
        tokens: InvitationTokens,
        organizations: OrganizationRepository,
        memberships: MembershipRepository,
        directory: TeamDirectory,
        auditLog: AuditLog,
      ) => new AcceptInvitation({ invitations, tokens, organizations, memberships, directory, auditLog }),
    },
  ],
})
export class TeamModule {}
