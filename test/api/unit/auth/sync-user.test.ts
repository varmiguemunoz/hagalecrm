import { describe, expect, it } from 'vitest'
import { SyncUser } from '@/modules/auth/application/sync-user'
import { InMemoryUserRepository } from '@test/support/in-memory-user.repository'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const createdAt = new Date('2026-01-01T00:00:00.000Z')

describe('SyncUser', () => {
  it('updates the profile and keeps the creation date and the phone', async () => {
    const users = new InMemoryUserRepository()
    await users.save({ id: 'user_1', email: 'old@example.com', name: 'Old', phone: '+573001234567', imageUrl: null, createdAt })

    await new SyncUser(users, immediateUnitOfWork).saveProfile('user_1', { email: 'new@example.com', name: 'New', imageUrl: null })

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
    const users = new InMemoryUserRepository()
    await users.save({ id: 'user_1', email: null, name: null, phone: null, imageUrl: null, createdAt })

    await new SyncUser(users, immediateUnitOfWork).remove('user_1')

    expect(await users.findById('user_1')).toBeNull()
  })
})
