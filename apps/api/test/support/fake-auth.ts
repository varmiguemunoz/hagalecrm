import type { IdentityProvider } from '@/modules/auth/domain/identity-provider'
import type { SessionVerifier } from '@/modules/auth/domain/session-verifier'

const TEST_TOKEN_PREFIX = 'test-user:'

export function authHeader(userId: string) {
  return { Authorization: `Bearer ${TEST_TOKEN_PREFIX}${userId}` }
}

export const fakeSessionVerifier: SessionVerifier = {
  async verifyUserId(token) {
    if (!token.startsWith(TEST_TOKEN_PREFIX)) return null
    return token.slice(TEST_TOKEN_PREFIX.length)
  },
}

export const fakeIdentityProvider: IdentityProvider = {
  async getProfile(userId) {
    return { email: `${userId}@example.com`, name: `Test ${userId}`, imageUrl: null }
  },
}
