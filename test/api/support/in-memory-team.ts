import type { Invitation, NewInvitation } from '@/modules/team/domain/invitation'
import type { InvitationMessage, InvitationNotifier } from '@/modules/team/ports/invitation-notifier'
import type { InvitationTokens } from '@/modules/team/ports/invitation-token'
import type { InvitationRepository } from '@/modules/team/ports/invitation.repository'
import type { TeamDirectory, TeamPerson } from '@/modules/team/ports/team-directory'
import type { Email, EmailSender } from '@/core/email/email-sender'
import { fakeObjectId } from '@test/support/fake-object-id'
import type { InvitationEmailSender } from '@/modules/team/ports/invitation-email-sender'

export class InMemoryInvitationRepository implements InvitationRepository {
  readonly invitations: Invitation[] = []

  async create(invitation: NewInvitation) {
    const created: Invitation = { ...invitation, id: fakeObjectId(), status: 'pending', createdAt: new Date(), acceptedBy: null }
    this.invitations.push(created)
    return created
  }

  async findById(id: string) {
    return this.invitations.find((invitation) => invitation.id === id) ?? null
  }

  async findByTokenHash(tokenHash: string) {
    return this.invitations.find((invitation) => invitation.tokenHash === tokenHash) ?? null
  }

  async listPending(organizationId: string) {
    return this.invitations.filter((invitation) => invitation.organizationId === organizationId && invitation.status === 'pending')
  }

  async markAccepted(id: string, userId: string) {
    Object.assign(this.mustFind(id), { status: 'accepted', acceptedBy: userId })
  }

  async revoke(id: string) {
    Object.assign(this.mustFind(id), { status: 'revoked' })
  }

  private mustFind(id: string) {
    const invitation = this.invitations.find((candidate) => candidate.id === id)
    if (!invitation) throw new Error(`Invitation ${id} not found`)
    return invitation
  }
}

export class SequentialInvitationTokens implements InvitationTokens {
  private counter = 0

  create() {
    this.counter += 1
    const token = `token-${this.counter}`
    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string) {
    return `hash:${token}`
  }
}

export class RecordingInvitationNotifier implements InvitationNotifier {
  readonly messages: InvitationMessage[] = []

  async notify(message: InvitationMessage) {
    this.messages.push(message)
  }
}

export class FakeTeamDirectory implements TeamDirectory {
  async findPeople(userIds: string[]) {
    return userIds.map((id) => this.person(id))
  }

  async findSignedInPerson(userId: string) {
    return this.person(userId)
  }

  private person(id: string): TeamPerson {
    return { id, name: `Test ${id}`, email: `${id}@example.com`, imageUrl: null }
  }
}

export class InMemoryEmailSender implements EmailSender {
  readonly sent: Email[] = []

  async send(email: Email) {
    this.sent.push(email)
  }

  tokenSentTo(address: string) {
    const email = [...this.sent].reverse().find((candidate) => candidate.to === address)
    const token = email?.text.match(/\/invitations\/([\w-]+)/)?.[1]
    if (!token) throw new Error(`No invitation was sent to ${address}`)
    return token
  }
}

export class RecordingInvitationEmailSender implements InvitationEmailSender {
  readonly sent: { message: InvitationMessage; idempotencyKey: string }[] = []

  async send(message: InvitationMessage, idempotencyKey: string) {
    this.sent.push({ message, idempotencyKey })
  }
}
