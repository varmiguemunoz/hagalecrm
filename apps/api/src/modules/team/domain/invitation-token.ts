export const INVITATION_TOKENS = Symbol('InvitationTokens')

export interface InvitationTokens {
  create(): { token: string; tokenHash: string }
  hash(token: string): string
}
