import { describe, expect, it } from 'vitest'
import { websiteHref } from '@/modules/directory/lib/website'

describe('websiteHref', () => {
  it('adds https only when the website has no protocol', () => {
    expect(websiteHref('sonrisa.co')).toBe('https://sonrisa.co')
    expect(websiteHref('http://sonrisa.co')).toBe('http://sonrisa.co')
  })
})
