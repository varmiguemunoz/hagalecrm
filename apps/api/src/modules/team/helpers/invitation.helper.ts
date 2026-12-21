import { DomainError } from '@/core/errors/domain-error'
import type { Invitation, InvitationStatus } from '@/modules/team/types/invitation.types'

const DAY_IN_MS = 24 * 60 * 60 * 1000
const INVITATION_LIFETIME_IN_DAYS = 14

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

function invitationExpiry(now: Date) {
  return new Date(now.getTime() + INVITATION_LIFETIME_IN_DAYS * DAY_IN_MS)
}

function currentStatus(invitation: Invitation, now: Date): InvitationStatus {
  if (invitation.status !== 'pending') return invitation.status
  return invitation.expiresAt <= now ? 'expired' : 'pending'
}

function assertCanBeAccepted(invitation: Invitation, now: Date) {
  const status = currentStatus(invitation, now)
  if (status === 'revoked') throw new DomainError('INVALID', 'This invitation was cancelled', { reason: 'invitation_revoked' })
  if (status === 'expired') throw new DomainError('INVALID', 'This invitation expired', { reason: 'invitation_expired' })
}

function assertInvitedEmail(invitation: Invitation, userEmail: string | null) {
  const matches = userEmail !== null && normalizeEmail(userEmail) === invitation.email
  if (!matches)
    throw new DomainError('FORBIDDEN', 'This invitation belongs to another email', {
      reason: 'email_mismatch',
      invitedEmail: invitation.email,
    })
}

export { assertCanBeAccepted, assertInvitedEmail, currentStatus, invitationExpiry, normalizeEmail }
