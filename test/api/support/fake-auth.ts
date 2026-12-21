import { ClerkClient } from '@/modules/auth'

const TEST_TOKEN_PREFIX = 'test-user:'

export function authHeader(userId: string) {
  return { Authorization: `Bearer ${TEST_TOKEN_PREFIX}${userId}` }
}

export class FakeClerkClient extends ClerkClient {
  override async verifyUserId(token: string) {
    if (!token.startsWith(TEST_TOKEN_PREFIX)) return null
    return token.slice(TEST_TOKEN_PREFIX.length)
  }

  override async getProfile(userId: string) {
    return { email: `${userId}@example.com`, name: `Test ${userId}`, imageUrl: null }
  }
}
