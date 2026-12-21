import { describe, expect, it } from 'vitest'
import { parseAmountCents, readCurrency } from '@/modules/intake/helpers/lead-amount.helper'
import { chooseOwner } from '@/modules/intake/helpers/lead-owner.helper'

describe('parseAmountCents', () => {
  it('reads plain amounts, decimals and thousands separators', () => {
    expect(parseAmountCents('1500')).toBe(150_000)
    expect(parseAmountCents('1500,50')).toBe(150_050)
    expect(parseAmountCents('$ 2.500.000')).toBe(250_000_000)
    expect(parseAmountCents('1,200,000 USD')).toBe(120_000_000)
  })

  it('ignores what is not an amount', () => {
    expect(parseAmountCents('a convenir')).toBeNull()
    expect(parseAmountCents('1.2.3,4')).toBeNull()
  })

  it('falls back to dollars for unknown currencies', () => {
    expect(readCurrency(' mxn ')).toBe('MXN')
    expect(readCurrency('EUR')).toBe('USD')
    expect(readCurrency(undefined)).toBe('USD')
  })
})

describe('chooseOwner', () => {
  const members = [
    { userId: 'pedro', email: 'pedro@example.com' },
    { userId: 'marta', email: 'Marta@Example.com' },
  ]

  it('prefers the person named in the form, then the default owner', () => {
    expect(chooseOwner(members, 'marta@example.com', 'pedro')).toBe('marta')
    expect(chooseOwner(members, 'nadie@example.com', 'pedro')).toBe('pedro')
    expect(chooseOwner(members, null, 'gone')).toBeNull()
  })
})
