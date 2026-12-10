import { describe, expect, it } from 'vitest'
import { createLeadSchema } from './lead.contract.js'

const lead = {
  name: 'Valentina Rojas',
  company: '',
  phone: '+57 300 123 4567',
  email: null,
  city: null,
  source: 'Facebook Ads',
  campaign: null,
  valueCents: null,
  currency: 'USD',
  ownerId: null,
  attributes: { bedrooms: '2' },
}

describe('createLeadSchema', () => {
  it('turns empty optional text into null', () => {
    expect(createLeadSchema.parse(lead).company).toBeNull()
  })

  it('needs a phone or an email to reach the lead', () => {
    expect(createLeadSchema.safeParse({ ...lead, phone: '' }).success).toBe(false)
  })
})
