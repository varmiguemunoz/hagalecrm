import { describe, expect, it, vi } from 'vitest'
import { UsersService } from '@/modules/auth'
import { FakeClerkClient } from '@test/support/fake-auth'
import { InMemoryUserRepository } from '@test/support/in-memory-user.repository'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const profile = { email: 'ana@example.com', name: 'Ana', imageUrl: null }
const createdAt = new Date('2026-01-01T00:00:00.000Z')

function setUp() {
  const users = new InMemoryUserRepository()
  const clerk = new FakeClerkClient()
  vi.spyOn(clerk, 'getProfile').mockResolvedValue(profile)
  return { users, clerk, service: new UsersService(users, clerk, immediateUnitOfWork) }
}

describe('UsersService.ensure', () => {
  it('creates the user from the identity provider the first time', async () => {
    const { users, service } = setUp()

    const user = await service.ensure('user_1')

    expect(user).toMatchObject({ id: 'user_1', ...profile })
    expect(await users.findById('user_1')).toEqual(user)
  })

  it('returns the stored user without asking the identity provider again', async () => {
    const { clerk, service } = setUp()
    const firstUser = await service.ensure('user_1')

    const secondUser = await service.ensure('user_1')

    expect(secondUser).toEqual(firstUser)
    expect(clerk.getProfile).toHaveBeenCalledTimes(1)
  })
})

describe('UsersService.saveProfile and remove', () => {
  it('updates the profile and keeps the creation date and the phone', async () => {
    const { users, service } = setUp()
    await users.save({ id: 'user_1', email: 'old@example.com', name: 'Old', phone: '+573001234567', imageUrl: null, createdAt })

    await service.saveProfile('user_1', { email: 'new@example.com', name: 'New', imageUrl: null })

    expect(await users.findById('user_1')).toEqual({
      id: 'user_1',
      email: 'new@example.com',
      name: 'New',
      phone: '+573001234567',
      imageUrl: null,
      createdAt,
    })
  })

  it('removes the user', async () => {
    const { users, service } = setUp()
    await users.save({ id: 'user_1', email: null, name: null, phone: null, imageUrl: null, createdAt })

    await service.remove('user_1')

    expect(await users.findById('user_1')).toBeNull()
  })
})
