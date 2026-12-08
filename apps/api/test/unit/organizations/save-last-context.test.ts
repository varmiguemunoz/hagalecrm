import { describe, expect, it } from 'vitest'
import { SaveLastContext } from '@/modules/organizations/application/save-last-context'
import {
  InMemoryLastContextRepository,
  InMemoryMembershipRepository,
  InMemoryOrganizationRepository,
} from '@test/support/in-memory-organizations'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

async function setUp() {
  const organizations = new InMemoryOrganizationRepository()
  const memberships = new InMemoryMembershipRepository()
  const lastContexts = new InMemoryLastContextRepository()
  const crm = await organizations.create({ type: 'crm', name: 'CRM', status: 'active', parentAgencyId: null })
  await memberships.save({ userId: 'user_1', organizationId: crm.id, role: 'seller' })

  return { saveLastContext: new SaveLastContext(organizations, memberships, lastContexts, immediateUnitOfWork), lastContexts, crm }
}

describe('SaveLastContext', () => {
  it('remembers a workspace the user can open', async () => {
    const { saveLastContext, lastContexts, crm } = await setUp()

    await saveLastContext.execute('user_1', { kind: 'crm', id: crm.id })

    expect(await lastContexts.find('user_1')).toEqual({ kind: 'crm', id: crm.id })
  })

  it('refuses a workspace the user cannot open', async () => {
    const { saveLastContext, crm } = await setUp()

    await expect(saveLastContext.execute('user_2', { kind: 'crm', id: crm.id })).rejects.toMatchObject({ code: 'FORBIDDEN' })
  })
})
