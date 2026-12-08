import { describe, expect, it, vi } from 'vitest'
import { EnsureUser } from '@/modules/auth/application/ensure-user'
import type { IdentityProvider } from '@/modules/auth/domain/identity-provider'
import { InMemoryUserRepository } from '@test/support/in-memory-user.repository'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const profile = { email: 'ana@example.com', name: 'Ana', imageUrl: null }

function createIdentityProvider(): IdentityProvider {
  return { getProfile: vi.fn().mockResolvedValue(profile) }
}

describe('EnsureUser', () => {
  it('creates the user from the identity provider the first time', async () => {
    const users = new InMemoryUserRepository()
    const ensureUser = new EnsureUser(users, createIdentityProvider(), immediateUnitOfWork)

    const user = await ensureUser.execute('user_1')

    expect(user).toMatchObject({ id: 'user_1', ...profile })
    expect(await users.findById('user_1')).toEqual(user)
  })

  it('returns the stored user without asking the identity provider again', async () => {
    const users = new InMemoryUserRepository()
    const identityProvider = createIdentityProvider()
    const ensureUser = new EnsureUser(users, identityProvider, immediateUnitOfWork)
    const firstUser = await ensureUser.execute('user_1')

    const secondUser = await ensureUser.execute('user_1')

    expect(secondUser).toEqual(firstUser)
    expect(identityProvider.getProfile).toHaveBeenCalledTimes(1)
  })
})
