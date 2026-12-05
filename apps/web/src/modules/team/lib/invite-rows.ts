import type { InvitationDraft, InvitationOutcome } from '@hagalecrm/shared'

export type RowOutcomes = Record<string, InvitationOutcome>

const keyOf = (email: string) => email.trim().toLowerCase()

export function outcomesByEmail(results: { email: string; outcome: InvitationOutcome }[]): RowOutcomes {
  return Object.fromEntries(results.map(({ email, outcome }) => [keyOf(email), outcome]))
}

export function rowsLeftToSend(rows: InvitationDraft[], outcomes: RowOutcomes) {
  return rows.filter((row) => outcomes[keyOf(row.email)] !== 'sent')
}

export function outcomeOf(outcomes: RowOutcomes, email: string) {
  return outcomes[keyOf(email)]
}
