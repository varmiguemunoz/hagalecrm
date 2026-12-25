import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { buildMetaPayload, hasMetaIdentifier, isTooOldForMeta } from '@/modules/conversions/helpers/meta-event.helper'
import { Lead, type LeadData } from '@/modules/leads/entities/lead.entity'

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex')
const WON_AT = new Date('2026-12-20T15:00:00.000Z')

function lead(overrides: Partial<LeadData> = {}) {
  return new Lead({
    id: 'lead_1',
    name: '  Valentina  Rojas Díaz ',
    email: ' Test@Example.com ',
    phone: '+57 300 123 4567',
    city: ' Medellín ',
    valueCents: 15_050_000,
    currency: 'COP',
    adClick: { fbc: 'fb.1.1.AbC', fbp: 'fb.1.1.999' },
    ...overrides,
  } as LeadData)
}

const eventOf = (subject: Lead) => buildMetaPayload(subject, WON_AT, null).data[0]

describe('Meta purchase event', () => {
  it('builds the event with hashed contact data and the ad click as it is', () => {
    expect(buildMetaPayload(lead(), WON_AT, null)).toEqual({
      data: [
        {
          event_name: 'Purchase',
          event_time: WON_AT.getTime() / 1000,
          event_id: 'won-lead_1',
          action_source: 'system_generated',
          user_data: {
            em: [sha256('test@example.com')],
            ph: [sha256('573001234567')],
            fn: [sha256('valentina')],
            ln: [sha256('rojas díaz')],
            ct: [sha256('medellín')],
            external_id: [sha256('lead_1')],
            fbc: 'fb.1.1.AbC',
            fbp: 'fb.1.1.999',
          },
          custom_data: { value: 150_500, currency: 'COP', lead_event_source: 'HágaleCRM' },
        },
      ],
    })
  })

  it('hashes the email the way Meta publishes it', () => {
    expect(eventOf(lead())?.user_data.em?.[0]).toMatch(/^973dfe46/)
  })

  it('adds the Colombian country code only to phones of ten digits', () => {
    expect(eventOf(lead({ phone: '300 123 4567' }))?.user_data.ph).toEqual([sha256('573001234567')])
    expect(eventOf(lead({ phone: '+1 (713) 555-0101' }))?.user_data.ph).toEqual([sha256('17135550101')])
  })

  it('leaves out what the lead does not have', () => {
    const event = eventOf(lead({ name: 'Ana', phone: null, city: null, valueCents: null, adClick: null }))

    expect(Object.keys(event?.user_data ?? {})).toEqual(['em', 'fn', 'external_id'])
    expect(event?.custom_data).toEqual({ value: 0, currency: 'COP', lead_event_source: 'HágaleCRM' })
  })

  it('writes the city without spaces or punctuation', () => {
    expect(eventOf(lead({ city: ' San José del Guaviare, ' }))?.user_data.ct).toEqual([sha256('sanjosédelguaviare')])
  })

  it('does not take an email or a phone used as name for a name', () => {
    expect(eventOf(lead({ name: 'ana@example.com' }))?.user_data.fn).toBeUndefined()
    expect(eventOf(lead({ name: '3001234567' }))?.user_data.fn).toBeUndefined()
  })

  it('adds the test event code only when there is one', () => {
    expect(buildMetaPayload(lead(), WON_AT, 'TEST123').test_event_code).toBe('TEST123')
    expect(buildMetaPayload(lead(), WON_AT, null)).not.toHaveProperty('test_event_code')
  })

  it('needs an email, a phone or an ad click to be matched', () => {
    expect(hasMetaIdentifier(lead({ email: null, phone: null, adClick: null }))).toBe(false)
    expect(hasMetaIdentifier(lead({ email: null, phone: null }))).toBe(true)
  })

  it('refuses events older than seven days', () => {
    expect(isTooOldForMeta(WON_AT, new Date('2026-12-27T15:00:00.000Z'))).toBe(false)
    expect(isTooOldForMeta(WON_AT, new Date('2026-12-27T15:00:01.000Z'))).toBe(true)
  })
})
