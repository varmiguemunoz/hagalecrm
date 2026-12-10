import type { INestApplication } from '@nestjs/common'
import { getModelToken } from '@nestjs/mongoose'
import type { Model } from 'mongoose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AUDIT_LOG, type AuditLog } from '@/shared/domain/audit-log'
import { AUDIT_ENTRY_MODEL, type AuditEntryDocument } from '@/shared/infrastructure/audit/audit-entry.schema'
import { fakeObjectId } from '@test/support/fake-object-id'
import { closeTestApp, createTestApp } from '@test/support/test-app'

describe('MongoAuditLog', () => {
  let app: INestApplication

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('stores who did what, where and when', async () => {
    const organizationId = fakeObjectId()

    await app.get<AuditLog>(AUDIT_LOG).record({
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
