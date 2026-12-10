import type { INestApplication } from '@nestjs/common'
import { getConnectionToken } from '@nestjs/mongoose'
import { type Connection, Schema, Types } from 'mongoose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { crmScopedPlugin } from '@/shared/infrastructure/persistence/crm-scoped.plugin'
import { closeTestApp, createTestApp } from '@test/support/test-app'

interface ScopedRecord {
  crmId: Types.ObjectId
  label: string
}

function scopedRecordModel(connection: Connection) {
  const schema = new Schema<ScopedRecord>({ crmId: { type: Schema.Types.ObjectId, required: true }, label: String })
  schema.plugin(crmScopedPlugin)
  return connection.model('ScopedRecord', schema)
}

describe('crmScopedPlugin', () => {
  let app: INestApplication
  let records: ReturnType<typeof scopedRecordModel>
  const crmId = new Types.ObjectId()

  beforeAll(async () => {
    app = await createTestApp()
    records = scopedRecordModel(app.get<Connection>(getConnectionToken()))
    await records.create({ crmId, label: 'first' })
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('answers a query that filters by crmId', async () => {
    expect(await records.countDocuments({ crmId })).toBe(1)
  })

  it('rejects a query without crmId', async () => {
    await expect(records.find({ label: 'first' })).rejects.toThrow('must filter by crmId')
  })

  it('rejects an update without crmId', async () => {
    await expect(records.updateMany({}, { label: 'changed' })).rejects.toThrow('must filter by crmId')
  })

  it('rejects an aggregation that does not start by matching crmId', async () => {
    await expect(records.aggregate([{ $match: { label: 'first' } }])).rejects.toThrow('must filter by crmId')
  })
})
