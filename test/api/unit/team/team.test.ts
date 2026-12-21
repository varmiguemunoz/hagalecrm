import { describe, expect, it } from 'vitest'
import { WorkspaceMembersRepository } from '@/modules/workspaces'
import { InvitationAcceptanceService } from '@/modules/team/services/invitation-acceptance.service'
import { InvitationsService } from '@/modules/team/services/invitations.service'
import { TeamMembersService } from '@/modules/team/services/team-members.service'
import type { InviteMemberCommand } from '@/modules/team/types/invitation.types'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { InMemoryMembershipRepository, InMemoryOrganizationRepository } from '@test/support/in-memory-organizations'
import {
  FakeTeamDirectory,
  InMemoryInvitationRepository,
  RecordingInvitationFailures,
  RecordingInvitationOutbox,
  SequentialInvitationTokens,
} from '@test/support/in-memory-team'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const invitations = new InMemoryInvitationRepository()
  const tokens = new SequentialInvitationTokens()
  const outbox = new RecordingInvitationOutbox()
  const failureReporter = new RecordingInvitationFailures()
  const directory = new FakeTeamDirectory()
  const auditLog = new InMemoryAuditLog()

  const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
  const standaloneCrm = await organizations.create({ type: 'crm', name: 'Panadería', status: 'active', parentAgencyId: null })
  await memberships.save({ userId: 'ana', organizationId: agency.id, role: 'owner' })
  await memberships.save({ userId: 'luis', organizationId: standaloneCrm.id, role: 'admin' })

  const members = new WorkspaceMembersRepository(organizations, memberships)
  const invitationsServiceWith = (Service: typeof InvitationsService) =>
    new Service(members, invitations, tokens, outbox, directory, failureReporter, auditLog, immediateUnitOfWork)
  const invitationsService = invitationsServiceWith(InvitationsService)
  const teamMembers = new TeamMembersService(members, memberships, invitations, directory, auditLog, immediateUnitOfWork)
  return {
    agency,
    standaloneCrm,
    memberships,
    invitations,
    outbox,
    failureReporter,
    invitationsServiceWith,
    invite: invitationsService,
    inviteMany: invitationsService,
    accept: new InvitationAcceptanceService(invitations, tokens, organizations, memberships, directory, auditLog, immediateUnitOfWork),
    changeRole: teamMembers,
    remove: teamMembers,
    revoke: invitationsService,
  }
}

describe('InvitationsService.invite', () => {
  it('sends the invitation with a token to the normalized email', async () => {
    const { invite, agency, outbox } = await setUp()

    const invitation = await invite.invite({
      actorId: 'ana',
      organization: agency,
      email: ' Amy@Example.com ',
      role: 'agency_admin',
      language: 'es',
    })

    expect(invitation).toMatchObject({ email: 'amy@example.com', role: 'agency_admin', status: 'pending' })
    expect(outbox.messages[0]).toMatchObject({
      email: 'amy@example.com',
      token: 'token-1',
      organizationName: 'Agencia Faro',
      inviterName: 'Test ana',
    })
  })

  it('refuses a role that does not belong to the workspace', async () => {
    const { invite, agency } = await setUp()

    await expect(
      invite.invite({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'seller', language: 'es' }),
    ).rejects.toMatchObject({
      details: { reason: 'role_mismatch' },
    })
  })

  it('refuses someone who is already in the team', async () => {
    const { invite, agency } = await setUp()

    await expect(
      invite.invite({ actorId: 'ana', organization: agency, email: 'ana@example.com', role: 'owner', language: 'es' }),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { reason: 'already_member' },
    })
  })

  it('replaces a pending invitation to the same email', async () => {
    const { invite, agency, invitations } = await setUp()
    const first = await invite.invite({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })

    await invite.invite({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'owner', language: 'en' })

    expect((await invitations.findById(first.id))?.status).toBe('revoked')
    expect(await invitations.listPending(agency.id)).toHaveLength(1)
  })
})

describe('InvitationAcceptanceService.accept', () => {
  it('adds the invited person with the role of the invitation', async () => {
    const { invite, accept, agency, memberships } = await setUp()
    await invite.invite({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })

    const workspace = await accept.accept('amy', 'token-1')

    expect(workspace).toEqual({ kind: 'agency', id: agency.id })
    expect(await memberships.listByUser('amy')).toEqual([{ userId: 'amy', organizationId: agency.id, role: 'agency_admin' }])
  })

  it('refuses someone signed in with another email', async () => {
    const { invite, accept, agency } = await setUp()
    await invite.invite({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })

    await expect(accept.accept('mallory', 'token-1')).rejects.toMatchObject({ code: 'FORBIDDEN', details: { reason: 'email_mismatch' } })
  })

  it('refuses an expired invitation', async () => {
    const { invite, accept, agency } = await setUp()
    const invitation = await invite.invite({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })
    invitation.expiresAt = new Date(Date.now() - 1000)

    await expect(accept.accept('amy', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_expired' } })
  })

  it('refuses a revoked invitation', async () => {
    const { invite, accept, revoke, agency } = await setUp()
    const invitation = await invite.invite({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })
    await revoke.revoke({ actorId: 'ana', organizationId: agency.id, invitationId: invitation.id })

    await expect(accept.accept('amy', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_revoked' } })
  })

  it('lets the same person open an invitation they already accepted, but nobody else', async () => {
    const { invite, accept, agency } = await setUp()
    await invite.invite({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })
    await accept.accept('amy', 'token-1')

    await expect(accept.accept('amy', 'token-1')).resolves.toEqual({ kind: 'agency', id: agency.id })
    await expect(accept.accept('mallory', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_used' } })
  })

  it('does not reveal unknown tokens', async () => {
    const { accept } = await setUp()

    await expect(accept.accept('amy', 'nope')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})

describe('Keeping someone in charge', () => {
  it('does not remove or demote the last owner of an agency', async () => {
    const { remove, changeRole, agency } = await setUp()

    await expect(remove.remove({ actorId: 'ana', organization: agency, userId: 'ana' })).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
    await expect(
      changeRole.changeRole({ actorId: 'ana', organization: agency, userId: 'ana', role: 'agency_admin' }),
    ).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
  })

  it('does not remove the last admin of a standalone CRM', async () => {
    const { remove, standaloneCrm } = await setUp()

    await expect(remove.remove({ actorId: 'luis', organization: standaloneCrm, userId: 'luis' })).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
  })

  it('removes an owner once another owner exists', async () => {
    const { remove, agency, memberships } = await setUp()
    await memberships.save({ userId: 'amy', organizationId: agency.id, role: 'owner' })

    await remove.remove({ actorId: 'amy', organization: agency, userId: 'ana' })

    expect(await memberships.listByUser('ana')).toEqual([])
  })
})

describe('InvitationsService.inviteMany', () => {
  it('sends every invitation and reports people already in the team', async () => {
    const { inviteMany, agency, outbox, failureReporter } = await setUp()

    const results = await inviteMany.inviteMany({
      actorId: 'ana',
      organization: agency,
      language: 'es',
      invitations: [
        { email: 'amy@example.com', role: 'agency_admin' },
        { email: 'ana@example.com', role: 'agency_admin' },
      ],
    })

    expect(results).toEqual([
      { email: 'amy@example.com', outcome: 'sent' },
      { email: 'ana@example.com', outcome: 'already_member' },
    ])
    expect(outbox.messages).toHaveLength(1)
    expect(failureReporter.failures).toEqual([])
  })

  it('reports a failed email and keeps sending the rest', async () => {
    const { agency, invitationsServiceWith, failureReporter } = await setUp()
    class FlakyInvitationsService extends InvitationsService {
      override async invite(command: InviteMemberCommand) {
        if (command.email === 'bad@example.com') throw new Error('mail server down')
        return super.invite(command)
      }
    }
    const inviteMany = invitationsServiceWith(FlakyInvitationsService)

    const results = await inviteMany.inviteMany({
      actorId: 'ana',
      organization: agency,
      language: 'es',
      invitations: [
        { email: 'bad@example.com', role: 'agency_admin' },
        { email: 'ok@example.com', role: 'agency_admin' },
      ],
    })

    expect(results.map((result) => result.outcome)).toEqual(['failed', 'sent'])
    expect(failureReporter.failures).toEqual(['bad@example.com'])
  })

  it('checks every role before sending anything', async () => {
    const { standaloneCrm, inviteMany, outbox } = await setUp()

    await expect(
      inviteMany.inviteMany({
        actorId: 'luis',
        organization: standaloneCrm,
        language: 'es',
        invitations: [
          { email: 'eva@example.com', role: 'seller' },
          { email: 'ola@example.com', role: 'owner' },
        ],
      }),
    ).rejects.toMatchObject({ details: { reason: 'role_mismatch' } })
    expect(outbox.messages).toEqual([])
  })
})
