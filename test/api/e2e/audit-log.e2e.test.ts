import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AuditLog } from '@/core/audit/audit-log'
import { AUDIT_ENTRY_MODEL, type AuditEntryDocument } from '@/core/audit/audit-entry.schema'
import { fakeObjectId } from '@test/support/fake-object-id'
import { closeTestApp, createTestApp } from '@test/support/test-app'

describe('AuditLog', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('stores who did what, where and when', async () => {
    const organizationId = fakeObjectId()

    await app.get<AuditLog>(AuditLog).record({
      organizationId,
      actorId: 'alice',
      action: 'crm.created',
      entityType: 'crm',
      entityId: 'crm_1',
      changes: { name: 'Monteleone Investments' },
    })

    const stored = await app.get<Model<AuditEntryDocument>>(getModelToken(AUDIT_ENTRY_MODEL)).findOne({ actorId: 'alice' }).lean()
    expect(stored).toMatchObject({ action: 'crm.created', entityId: 'crm_1', changes: { name: 'Monteleone Investments' } })
    expect(stored?.organizationId.toString()).toBe(organizationId)
    expect(stored?.recordedAt).toBeInstanceOf(Date)
  })
})
