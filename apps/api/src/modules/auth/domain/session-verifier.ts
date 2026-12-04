export const SESSION_VERIFIER = Symbol('SessionVerifier')

export interface SessionVerifier {
  verifyUserId(token: string): Promise<string | null>
}
