import { describe, expect, it } from 'vitest'
import { SendInvitationEmail } from '@/modules/team/application/send-invitation-email'
import { invitationExpiry } from '@/modules/team/domain/invitation'
import type { InvitationMessage } from '@/modules/team/domain/invitation-notifier'
import { InMemoryInvitationRepository, RecordingInvitationEmailSender, SequentialInvitationTokens } from '@test/support/in-memory-team'

const NOW = new Date('2026-12-15T12:00:00Z')

async function setUp() {
  const invitations = new InMemoryInvitationRepository()
  const tokens = new SequentialInvitationTokens()
  const emailSender = new RecordingInvitationEmailSender()
  const { token, tokenHash } = tokens.create()
  const invitation = await invitations.create({
    organizationId: 'crm-1',
    email: 'amy@example.com',
    role: 'seller',
    tokenHash,
    invitedBy: 'ana',
    language: 'es',
    expiresAt: invitationExpiry(NOW),
  })
  const message: InvitationMessage = {
    email: 'amy@example.com',
    token,
    organizationName: 'Rentas del Norte',
    organizationType: 'crm',
    role: 'seller',
    inviterName: 'Ana',
    language: 'es',
  }
  const sendEmail = (now: Date) => new SendInvitationEmail(invitations, tokens, emailSender, () => now)
  return { invitations, invitation, emailSender, message, sendEmail }
}

describe('SendInvitationEmail', () => {
  it('emails a pending invitation', async () => {
    const { emailSender, message, sendEmail } = await setUp()

    await sendEmail(NOW).execute(message, 'invitation-event-1')

    expect(emailSender.sent).toEqual([{ message, idempotencyKey: 'invitation-event-1' }])
  })

  it('skips an invitation that was revoked before the email went out', async () => {
    const { invitations, invitation, emailSender, message, sendEmail } = await setUp()
    await invitations.revoke(invitation.id)

    await sendEmail(NOW).execute(message, 'invitation-event-1')

    expect(emailSender.sent).toEqual([])
  })

  it('skips an invitation that already expired', async () => {
    const { emailSender, message, sendEmail } = await setUp()
    const afterExpiry = new Date(invitationExpiry(NOW).getTime() + 1)

    await sendEmail(afterExpiry).execute(message, 'invitation-event-1')

    expect(emailSender.sent).toEqual([])
  })

  it('skips a token that matches no invitation', async () => {
    const { emailSender, message, sendEmail } = await setUp()

    await sendEmail(NOW).execute({ ...message, token: 'unknown' }, 'invitation-event-1')

    expect(emailSender.sent).toEqual([])
  })
})
