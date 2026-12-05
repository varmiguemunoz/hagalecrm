import { describe, expect, it } from 'vitest'
import { leadFormDefaults, leadFormSchema, toLeadFields } from '@/modules/leads/lib/lead-form'

const filledForm = {
  ...leadFormDefaults(null),
  name: '  Valentina Rojas ',
  phone: '+57 300 123 4567',
  value: '1,500.50',
  attributes: [
    { key: 'Tratamiento', value: 'Ortodoncia' },
    { key: '', value: 'sin nombre' },
  ],
}

describe('lead form', () => {
  it('turns the form into lead fields with nulls for empty text', () => {
    const fields = toLeadFields(leadFormSchema.parse(filledForm))

    expect(fields).toMatchObject({
      name: 'Valentina Rojas',
      company: null,
      email: null,
      valueCents: 150_050,
      ownerId: null,
      attributes: { Tratamiento: 'Ortodoncia' },
    })
  })

  it('asks for a phone or an email', () => {
    const result = leadFormSchema.safeParse({ ...filledForm, phone: ' ' })

    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.path).toEqual(['phone'])
  })

  it('rejects an amount that is not a number', () => {
    expect(leadFormSchema.safeParse({ ...filledForm, value: '12abc' }).success).toBe(false)
  })
})
