import type { INestApplication } from '@nestjs/common'
import { getConnectionToken } from '@nestjs/mongoose'
import { type Connection, type Model, Schema } from 'mongoose'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { UNIT_OF_WORK, type UnitOfWork } from '@/shared/domain/unit-of-work'
import { closeTestApp, createTestApp } from '@test/support/test-app'

interface Probe {
  step: string
  group: string
}

describe('Unit of work', () => {
  let app: INestApplication
  let unitOfWork: UnitOfWork
  let connection: Connection
  let probes: Model<Probe>
  const notes = () => probes

  beforeAll(async () => {
    app = await createTestApp()
    unitOfWork = app.get(UNIT_OF_WORK)
    connection = app.get(getConnectionToken())
    probes = connection.model<Probe>('UowProbe', new Schema<Probe>({ step: String, group: String }))
    await probes.createCollection()
  })

  afterAll(async () => {
    await closeTestApp(app)
  })

  it('keeps every write when the work finishes', async () => {
    const result = await unitOfWork.run(async () => {
      await notes().create({ step: 'first', group: 'ok' })
      await notes().create({ step: 'second', group: 'ok' })
      return 'done'
    })

    expect(result).toBe('done')
    expect(await notes().countDocuments({ group: 'ok' })).toBe(2)
  })

  it('reverts every write when something fails half way', async () => {
    const failing = unitOfWork.run(async () => {
      await notes().create({ step: 'first', group: 'broken' })
      await unitOfWork.run(() => notes().create({ step: 'nested', group: 'broken' }))
      throw new Error('payment provider is down')
    })

    await expect(failing).rejects.toThrow('payment provider is down')
    expect(await notes().countDocuments({ group: 'broken' })).toBe(0)
  })
})
