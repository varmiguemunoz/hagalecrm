import type { Role } from '@/modules/organizations/domain/membership'
import { DomainError } from '@/shared/domain/domain-error'

export type InvitationLanguage = 'es' | 'en'
export type StoredInvitationStatus = 'pending' | 'accepted' | 'revoked'
export type InvitationStatus = StoredInvitationStatus | 'expired'

export interface Invitation {
  id: string
  organizationId: string
  email: string
  role: Role
  status: StoredInvitationStatus
  tokenHash: string
  invitedBy: string
  language: InvitationLanguage
  expiresAt: Date
  createdAt: Date
  acceptedBy: string | null
}

export type NewInvitation = Pick<Invitation, 'organizationId' | 'email' | 'role' | 'tokenHash' | 'invitedBy' | 'language' | 'expiresAt'>

const DAY_IN_MS = 24 * 60 * 60 * 1000
const INVITATION_LIFETIME_IN_DAYS = 14

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function invitationExpiry(now: Date) {
  return new Date(now.getTime() + INVITATION_LIFETIME_IN_DAYS * DAY_IN_MS)
}

export function currentStatus(invitation: Invitation, now: Date): InvitationStatus {
  if (invitation.status !== 'pending') return invitation.status
  return invitation.expiresAt <= now ? 'expired' : 'pending'
}

export function assertCanBeAccepted(invitation: Invitation, now: Date) {
  const status = currentStatus(invitation, now)
  if (status === 'revoked') throw new DomainError('INVALID', 'This invitation was cancelled', { reason: 'invitation_revoked' })
  if (status === 'expired') throw new DomainError('INVALID', 'This invitation expired', { reason: 'invitation_expired' })
}

export function assertInvitedEmail(invitation: Invitation, userEmail: string | null) {
  const matches = userEmail !== null && normalizeEmail(userEmail) === invitation.email
  if (!matches)
    throw new DomainError('FORBIDDEN', 'This invitation belongs to another email', {
      reason: 'email_mismatch',
      invitedEmail: invitation.email,
    })
}
