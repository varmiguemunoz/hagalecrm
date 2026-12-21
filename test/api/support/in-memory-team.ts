import { EventOutbox } from '@/core/events/event-outbox'
import type { Email, EmailSender } from '@/core/email/email-sender'
import { InvitationRepository } from '@/modules/team/repositories/invitation.repository'
import { InvitationFailureReporterService } from '@/modules/team/services/invitation-failure-reporter.service'
import { InvitationMailerService } from '@/modules/team/services/invitation-mailer.service'
import { InvitationTokensService } from '@/modules/team/services/invitation-tokens.service'
import { TeamDirectoryService } from '@/modules/team/services/team-directory.service'
import type { Invitation, InvitationMessage, NewInvitation } from '@/modules/team/types/invitation.types'
import type { TeamPerson } from '@/modules/team/types/team.types'
import { fakeObjectId } from '@test/support/fake-object-id'

export class InMemoryInvitationRepository extends InvitationRepository {
  readonly invitations: Invitation[] = []

  constructor() {
    super(null as never)
  }

  override async create(invitation: NewInvitation) {
    const created: Invitation = { ...invitation, id: fakeObjectId(), status: 'pending', createdAt: new Date(), acceptedBy: null }
    this.invitations.push(created)
    return created
  }

  override async findById(id: string) {
    return this.invitations.find((invitation) => invitation.id === id) ?? null
  }

  override async findByTokenHash(tokenHash: string) {
    return this.invitations.find((invitation) => invitation.tokenHash === tokenHash) ?? null
  }

  override async listPending(organizationId: string) {
    return this.invitations.filter((invitation) => invitation.organizationId === organizationId && invitation.status === 'pending')
  }

  override async markAccepted(id: string, userId: string) {
    Object.assign(this.mustFind(id), { status: 'accepted', acceptedBy: userId })
  }

  override async revoke(id: string) {
    Object.assign(this.mustFind(id), { status: 'revoked' })
  }

  private mustFind(id: string) {
    const invitation = this.invitations.find((candidate) => candidate.id === id)
    if (!invitation) throw new Error(`Invitation ${id} not found`)
    return invitation
  }
}

export class SequentialInvitationTokens extends InvitationTokensService {
  private counter = 0

  override create() {
    this.counter += 1
    const token = `token-${this.counter}`
    return { token, tokenHash: this.hash(token) }
  }

  override hash(token: string) {
    return `hash:${token}`
  }
}

export class RecordingInvitationOutbox extends EventOutbox {
  readonly messages: InvitationMessage[] = []

  constructor() {
    super(null as never)
  }

  override async add(_type: string, payload: object) {
    this.messages.push(payload as InvitationMessage)
  }
}

export class RecordingInvitationFailures extends InvitationFailureReporterService {
  readonly failures: string[] = []

  override report(email: string) {
    this.failures.push(email)
  }
}

export class FakeTeamDirectory extends TeamDirectoryService {
  constructor() {
    super(null as never, null as never)
  }

  override async findPeople(userIds: string[]) {
    return userIds.map((id) => this.person(id))
  }

  override async findSignedInPerson(userId: string) {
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

export class RecordingInvitationMailer extends InvitationMailerService {
  readonly sent: { message: InvitationMessage; idempotencyKey: string }[] = []

  constructor() {
    super(null as never)
  }

  override async send(message: InvitationMessage, idempotencyKey: string) {
    this.sent.push({ message, idempotencyKey })
  }
}
