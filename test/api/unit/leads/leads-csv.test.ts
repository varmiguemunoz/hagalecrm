import { describe, expect, it } from 'vitest'
import type { Lead } from '@/modules/leads/entities/lead.entity'
import { toLeadsCsv } from '@/modules/leads/helpers/leads-csv.helper'

const lead = {
  name: 'Rojas, Valentina',
  company: '=HYPERLINK("x")',
  phone: '+573001234567',
  email: 'ana@example.com',
  city: null,
  source: 'Facebook Ads',
  campaign: null,
  status: 'open',
  valueCents: 150_050,
  currency: 'USD',
  origin: 'webhook',
  createdAt: new Date('2026-12-04T15:00:00Z'),
  updatedAt: new Date('2026-12-06T10:00:00Z'),
  milestones: { firstContactedAt: new Date('2026-12-05T09:00:00Z'), qualifiedAt: null, wonAt: null, lostAt: null },
  discard: { category: 'not_interested', reason: 'Precio alto', discardedAt: new Date('2026-12-06T10:00:00Z') },
  attributes: { Tratamiento: 'Ortodoncia' },
} as unknown as Lead

describe('toLeadsCsv', () => {
  it('writes a header, quotes commas and neutralizes formulas', () => {
    const csv = toLeadsCsv([{ lead, stageName: 'Nuevo', ownerName: 'Pedro' }])
    const [header, row] = csv.replace('﻿', '').split('\r\n')

    expect(header).toBe(
      'name,company,phone,email,city,source,campaign,stage,status,owner,value,currency,origin,created_at,updated_at,' +
        'first_contacted_at,qualified_at,won_at,lost_at,discarded_at,discard_category,discard_reason,Tratamiento',
    )
    expect(row).toContain('"Rojas, Valentina"')
    expect(row).toContain(`"'=HYPERLINK(""x"")"`)
    expect(row).toContain("'+573001234567")
    expect(row).toContain('1500.5')
    expect(row).toContain('2026-12-05T09:00:00.000Z,,,,2026-12-06T10:00:00.000Z,not_interested,Precio alto,Ortodoncia')
  })

  it('leaves the discard columns empty for a lead that was never discarded', () => {
    const kept = { ...lead, discard: null } as unknown as Lead
    const [, row] = toLeadsCsv([{ lead: kept, stageName: null, ownerName: null }]).split('\r\n')

    expect(row).toContain('2026-12-05T09:00:00.000Z,,,,,,,Ortodoncia')
  })
})
