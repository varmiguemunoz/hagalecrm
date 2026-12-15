import { Inject, Injectable } from '@nestjs/common'
import type { Role, Organization } from '@/modules/workspaces'
import type { InvitationLanguage } from '@/modules/team/domain/invitation'
import { assertRoleFitsOrganization } from '@/modules/team/domain/team-rules'
import { DomainError } from '@/core/errors/domain-error'
import { InviteMember } from '@/modules/team/application/invite-member'
import { INVITATION_FAILURE_REPORTER, type InvitationFailureReporter } from '@/modules/team/ports/invitation-failure-reporter'

export interface InviteMembersCommand {
  actorId: string
  organization: Organization
  invitations: { email: string; role: Role }[]
  language: InvitationLanguage
}

export type InvitationOutcome = 'sent' | 'already_member' | 'failed'

const isAlreadyMember = (error: unknown) => error instanceof DomainError && error.details.reason === 'already_member'

@Injectable()
export class InviteMembers {
  constructor(
    private readonly inviteMember: InviteMember,
    @Inject(INVITATION_FAILURE_REPORTER) private readonly reportFailure: InvitationFailureReporter,
  ) {}

  async execute({ actorId, organization, invitations, language }: InviteMembersCommand) {
    for (const { role } of invitations) assertRoleFitsOrganization(role, organization)

    const results: { email: string; outcome: InvitationOutcome }[] = []
    for (const { email, role } of invitations) {
      results.push({ email, outcome: await this.inviteOne({ actorId, organization, email, role, language }) })
    }
    return results
  }

  private async inviteOne(command: {
    actorId: string
    organization: Organization
    email: string
    role: Role
    language: InvitationLanguage
  }) {
    try {
      await this.inviteMember.execute(command)
      return 'sent' as const
    } catch (error) {
      if (isAlreadyMember(error)) return 'already_member' as const
      this.reportFailure(command.email, error)
      return 'failed' as const
    }
  }
}
