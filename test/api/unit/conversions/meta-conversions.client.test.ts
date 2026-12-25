import { afterEach, describe, expect, it, vi } from 'vitest'
import { MetaConversionsClient } from '@/modules/conversions/clients/meta-conversions.client'

const TOKEN = 'EAAB-secret-token-0001'
const payload = { data: [] }
const answer = (status: number, body: object) => new Response(JSON.stringify(body), { status })
const send = () => new MetaConversionsClient().send('123456789012345', TOKEN, payload)

describe('MetaConversionsClient', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('posts the events and the token in the body, never in the address', async () => {
    const fetch = vi.fn().mockResolvedValue(answer(200, { events_received: 1 }))
    vi.stubGlobal('fetch', fetch)

    expect(await send()).toEqual({ ok: true })
    const [url, options] = fetch.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://graph.facebook.com/v26.0/123456789012345/events')
    expect(JSON.parse(options.body as string)).toEqual({ data: [], access_token: TOKEN })
  })

  it('answers the reason of a refusal without the token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer(400, { error: { message: `Invalid token ${TOKEN}` } })))

    expect(await send()).toEqual({ ok: false, error: 'Meta answered 400: Invalid token [token]' })
  })

  it('throws when Meta is down, so it is tried again', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer(503, {})))

    await expect(send()).rejects.toThrow('Meta answered 503')
  })

  it.each([
    ['a rate limit', 429, {}],
    ['a timeout', 408, {}],
    ['an error Meta marks as transient', 400, { error: { message: 'Please retry', is_transient: true } }],
  ])('throws on %s, so it is tried again', async (_case, status, body) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer(status, body)))

    await expect(send()).rejects.toThrow(`Meta answered ${status}`)
  })

  it('keeps the reason of a retryable refusal, without the token', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(answer(429, { error: { message: `Too many calls for ${TOKEN}` } })))

    await expect(send()).rejects.toThrow('Meta answered 429: Too many calls for [token]')
  })

  it('throws without the request when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error(`request with ${TOKEN} failed`)))

    await expect(send()).rejects.toThrow('Meta could not be reached')
    await expect(send()).rejects.not.toThrow(TOKEN)
  })
})
