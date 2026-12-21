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
  attributes: { Tratamiento: 'Ortodoncia' },
} as unknown as Lead

describe('toLeadsCsv', () => {
  it('writes a header, quotes commas and neutralizes formulas', () => {
    const csv = toLeadsCsv([{ lead, stageName: 'Nuevo', ownerName: 'Pedro' }])
    const [header, row] = csv.replace('﻿', '').split('\r\n')

    expect(header).toBe('name,company,phone,email,city,source,campaign,stage,status,owner,value,currency,origin,created_at,Tratamiento')
    expect(row).toContain('"Rojas, Valentina"')
    expect(row).toContain(`"'=HYPERLINK(""x"")"`)
    expect(row).toContain("'+573001234567")
    expect(row).toContain('1500.5')
  })
})
