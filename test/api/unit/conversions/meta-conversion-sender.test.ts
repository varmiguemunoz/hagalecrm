import { randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { MetaConversionsClient } from '@/modules/conversions/clients/meta-conversions.client'
import { encryptSecret } from '@/modules/conversions/helpers/secret-cipher.helper'
import { MetaConversionSenderService } from '@/modules/conversions/services/meta-conversion-sender.service'
import type { MetaPayload, MetaSendResult } from '@/modules/conversions/types/meta-conversions.types'
import { Lead } from '@/modules/leads/entities/lead.entity'
import { InMemoryMetaConversionEvents, InMemoryMetaConversionsSettings } from '@test/support/in-memory-conversions'
import { InMemoryLeadRepository, leadFields } from '@test/support/in-memory-leads'

const CRM = 'crm_1'
const NOW = new Date('2026-12-20T15:00:00.000Z')
const KEY = randomBytes(32).toString('base64')

class FakeMetaClient extends MetaConversionsClient {
  readonly calls: { pixelId: string; accessToken: string; payload: MetaPayload }[] = []
  result: MetaSendResult | Error = { ok: true }

  override async send(pixelId: string, accessToken: string, payload: MetaPayload) {
    this.calls.push({ pixelId, accessToken, payload })
    if (this.result instanceof Error) throw this.result
    return this.result
  }
}

async function setUp({ secretsKey = KEY as string | null, isConnected = true } = {}) {
  const leads = new InMemoryLeadRepository()
  const settings = new InMemoryMetaConversionsSettings()
  const records = new InMemoryMetaConversionEvents()
  const client = new FakeMetaClient()
  const origin = { origin: 'webhook' as const, stageId: null, status: 'won' as const, createdBy: 'system', updatedBy: 'system' }
  const milestones = { firstContactedAt: NOW, qualifiedAt: NOW, wonAt: NOW, lostAt: null }
  const lead = await leads.create({ ...leadFields(), ...origin, crmId: CRM, milestones, discard: null, adClick: null })
  if (isConnected) {
    const encryptedToken = encryptSecret('the-token', KEY)
    await settings.save(CRM, { pixelId: '123456789012345', encryptedToken, tokenHint: 'oken', testEventCode: null })
  }
  const sender = new MetaConversionSenderService(records, settings, leads, client, secretsKey, () => NOW)
  const send = (wonAt = NOW) => sender.send({ crmId: CRM, leadId: lead.id, wonAt: wonAt.toISOString() })

  return { lead: new Lead(lead), leads, settings, records, client, send }
}

describe('MetaConversionSenderService', () => {
  it('sends the purchase with the stored token and remembers it', async () => {
    const { lead, client, records, settings, send } = await setUp()

    await send()

    expect(client.calls).toMatchObject([{ pixelId: '123456789012345', accessToken: 'the-token' }])
    expect(client.calls[0]?.payload.data[0]?.event_id).toBe(`won-${lead.id}`)
    expect(records.records).toEqual([{ crmId: CRM, leadId: lead.id, status: 'sent', error: null, at: NOW }])
    expect(await settings.findByCrm(CRM)).toMatchObject({ lastSentAt: NOW, lastError: null })
  })

  it('sends a lead only once', async () => {
    const { client, send } = await setUp()

    await send()
    await send()

    expect(client.calls).toHaveLength(1)
  })

  it.each([
    ['is older than seven days', {}, new Date('2026-12-12T15:00:00.000Z')],
    ['has no connection', { isConnected: false }, NOW],
  ])('skips, without error, a win that %s', async (_case, options, wonAt) => {
    const { client, records, send } = await setUp(options)

    await send(wonAt)

    expect(client.calls).toEqual([])
    expect(records.records).toMatchObject([{ status: 'skipped', error: null }])
  })

  it('records a connected CRM whose server has no secrets key as failed', async () => {
    const { client, records, settings, send } = await setUp({ secretsKey: null })

    await send()

    expect(client.calls).toEqual([])
    expect(records.records).toMatchObject([{ status: 'failed', error: 'SECRETS_KEY is not set on the server' }])
    expect(await settings.findByCrm(CRM)).toMatchObject({ lastError: 'SECRETS_KEY is not set on the server' })
  })

  it('skips, without error, a win of a CRM with no secrets key and no connection', async () => {
    const { records, send } = await setUp({ secretsKey: null, isConnected: false })

    await send()

    expect(records.records).toMatchObject([{ status: 'skipped', error: null }])
  })

  it('records the lead of a failed attempt and sends it on a later retry', async () => {
    const { client, records, send } = await setUp()
    client.result = new Error('Meta could not be reached')

    await expect(send()).rejects.toThrow('Meta could not be reached')
    expect(records.records).toMatchObject([{ status: 'failed', error: 'Meta could not be reached' }])

    client.result = { ok: true }
    await send()

    expect(client.calls).toHaveLength(2)
    expect(records.records).toMatchObject([{ status: 'sent', error: null }])
  })

  it('records a refusal of Meta without asking for a retry', async () => {
    const { client, records, settings, send } = await setUp()
    client.result = { ok: false, error: 'Meta answered 400: bad pixel' }

    await send()

    expect(records.records).toMatchObject([{ status: 'failed', error: 'Meta answered 400: bad pixel' }])
    expect(await settings.findByCrm(CRM)).toMatchObject({ lastError: 'Meta answered 400: bad pixel', lastErrorAt: NOW })
  })

  it('fails, so it is retried, when Meta cannot be reached', async () => {
    const { client, settings, send } = await setUp()
    client.result = new Error('Meta could not be reached')

    await expect(send()).rejects.toThrow('Meta could not be reached')

    expect(await settings.findByCrm(CRM)).toMatchObject({ lastError: 'Meta could not be reached', lastErrorAt: NOW })
  })

  it('records a token that cannot be read with the current key', async () => {
    const { client, records, send } = await setUp({ secretsKey: randomBytes(32).toString('base64') })

    await send()

    expect(client.calls).toEqual([])
    expect(records.records).toMatchObject([{ status: 'failed' }])
  })

  it('does nothing for a lead that no longer exists', async () => {
    const { lead, leads, client, records, send } = await setUp()
    await leads.delete(lead)

    await send()

    expect(client.calls).toEqual([])
    expect(records.records).toEqual([])
  })
})
