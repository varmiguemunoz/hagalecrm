import { describe, expect, it } from 'vitest'
import { AcceptInvitation } from '@/modules/team/application/accept-invitation'
import { ChangeMemberRole } from '@/modules/team/application/change-member-role'
import { InviteMember } from '@/modules/team/application/invite-member'
import { RemoveMember } from '@/modules/team/application/remove-member'
import { RevokeInvitation } from '@/modules/team/application/revoke-invitation'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { InMemoryMembershipRepository, InMemoryOrganizationRepository } from '@test/support/in-memory-organizations'
import {
  FakeTeamDirectory,
  InMemoryInvitationRepository,
  RecordingInvitationNotifier,
  SequentialInvitationTokens,
} from '@test/support/in-memory-team'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const invitations = new InMemoryInvitationRepository()
  const tokens = new SequentialInvitationTokens()
  const notifier = new RecordingInvitationNotifier()
  const directory = new FakeTeamDirectory()
  const auditLog = new InMemoryAuditLog()

  const agency = await organizations.create({ type: 'agency', name: 'Agencia Faro', status: 'active', parentAgencyId: null })
  const standaloneCrm = await organizations.create({ type: 'crm', name: 'Panadería', status: 'active', parentAgencyId: null })
  await memberships.save({ userId: 'ana', organizationId: agency.id, role: 'owner' })
  await memberships.save({ userId: 'luis', organizationId: standaloneCrm.id, role: 'admin' })

  const ports = { memberships, invitations, tokens, notifier, directory, auditLog }
  return {
    agency,
    standaloneCrm,
    memberships,
    invitations,
    notifier,
    invite: new InviteMember(ports),
    accept: new AcceptInvitation({ ...ports, organizations }),
    changeRole: new ChangeMemberRole(memberships, auditLog),
    remove: new RemoveMember(memberships, auditLog),
    revoke: new RevokeInvitation(invitations, auditLog),
  }
}

describe('InviteMember', () => {
  it('sends the invitation with a token to the normalized email', async () => {
    const { invite, agency, notifier } = await setUp()

    const invitation = await invite.execute({
      actorId: 'ana',
      organization: agency,
      email: ' Amy@Example.com ',
      role: 'agency_admin',
      language: 'es',
    })

    expect(invitation).toMatchObject({ email: 'amy@example.com', role: 'agency_admin', status: 'pending' })
    expect(notifier.messages[0]).toMatchObject({
      email: 'amy@example.com',
      token: 'token-1',
      organizationName: 'Agencia Faro',
      inviterName: 'Test ana',
    })
  })

  it('refuses a role that does not belong to the workspace', async () => {
    const { invite, agency } = await setUp()

    await expect(
      invite.execute({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'seller', language: 'es' }),
    ).rejects.toMatchObject({
      details: { reason: 'role_mismatch' },
    })
  })

  it('refuses someone who is already in the team', async () => {
    const { invite, agency } = await setUp()

    await expect(
      invite.execute({ actorId: 'ana', organization: agency, email: 'ana@example.com', role: 'owner', language: 'es' }),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { reason: 'already_member' },
    })
  })

  it('replaces a pending invitation to the same email', async () => {
    const { invite, agency, invitations } = await setUp()
    const first = await invite.execute({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })

    await invite.execute({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'owner', language: 'en' })

    expect((await invitations.findById(first.id))?.status).toBe('revoked')
    expect(await invitations.listPending(agency.id)).toHaveLength(1)
  })
})

describe('AcceptInvitation', () => {
  it('adds the invited person with the role of the invitation', async () => {
    const { invite, accept, agency, memberships } = await setUp()
    await invite.execute({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })

    const workspace = await accept.execute('amy', 'token-1')

    expect(workspace).toEqual({ kind: 'agency', id: agency.id })
    expect(await memberships.listByUser('amy')).toEqual([{ userId: 'amy', organizationId: agency.id, role: 'agency_admin' }])
  })

  it('refuses someone signed in with another email', async () => {
    const { invite, accept, agency } = await setUp()
    await invite.execute({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })

    await expect(accept.execute('mallory', 'token-1')).rejects.toMatchObject({ code: 'FORBIDDEN', details: { reason: 'email_mismatch' } })
  })

  it('refuses an expired invitation', async () => {
    const { invite, accept, agency } = await setUp()
    const invitation = await invite.execute({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })
    invitation.expiresAt = new Date(Date.now() - 1000)

    await expect(accept.execute('amy', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_expired' } })
  })

  it('refuses a revoked invitation', async () => {
    const { invite, accept, revoke, agency } = await setUp()
    const invitation = await invite.execute({
      actorId: 'ana',
      organization: agency,
      email: 'amy@example.com',
      role: 'agency_admin',
      language: 'es',
    })
    await revoke.execute({ actorId: 'ana', organizationId: agency.id, invitationId: invitation.id })

    await expect(accept.execute('amy', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_revoked' } })
  })

  it('lets the same person open an invitation they already accepted, but nobody else', async () => {
    const { invite, accept, agency } = await setUp()
    await invite.execute({ actorId: 'ana', organization: agency, email: 'amy@example.com', role: 'agency_admin', language: 'es' })
    await accept.execute('amy', 'token-1')

    await expect(accept.execute('amy', 'token-1')).resolves.toEqual({ kind: 'agency', id: agency.id })
    await expect(accept.execute('mallory', 'token-1')).rejects.toMatchObject({ details: { reason: 'invitation_used' } })
  })

  it('does not reveal unknown tokens', async () => {
    const { accept } = await setUp()

    await expect(accept.execute('amy', 'nope')).rejects.toMatchObject({ code: 'NOT_FOUND' })
  })
})

describe('Keeping someone in charge', () => {
  it('does not remove or demote the last owner of an agency', async () => {
    const { remove, changeRole, agency } = await setUp()

    await expect(remove.execute({ actorId: 'ana', organization: agency, userId: 'ana' })).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
    await expect(changeRole.execute({ actorId: 'ana', organization: agency, userId: 'ana', role: 'agency_admin' })).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
  })

  it('does not remove the last admin of a standalone CRM', async () => {
    const { remove, standaloneCrm } = await setUp()

    await expect(remove.execute({ actorId: 'luis', organization: standaloneCrm, userId: 'luis' })).rejects.toMatchObject({
      details: { reason: 'last_owner' },
    })
  })

  it('removes an owner once another owner exists', async () => {
    const { remove, agency, memberships } = await setUp()
    await memberships.save({ userId: 'amy', organizationId: agency.id, role: 'owner' })

    await remove.execute({ actorId: 'amy', organization: agency, userId: 'ana' })

    expect(await memberships.listByUser('ana')).toEqual([])
  })
})
