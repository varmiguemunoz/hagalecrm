import { randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { decryptSecret, encryptSecret } from '@/modules/conversions/helpers/secret-cipher.helper'

const key = randomBytes(32).toString('base64')

describe('secret cipher', () => {
  it('reads back what it encrypted, without keeping the plain text', () => {
    const encrypted = encryptSecret('EAAB-secret-token', key)

    expect(decryptSecret(encrypted, key)).toBe('EAAB-secret-token')
    expect(JSON.stringify(encrypted)).not.toContain('EAAB-secret-token')
  })

  it('uses a new iv every time', () => {
    expect(encryptSecret('same', key).iv).not.toBe(encryptSecret('same', key).iv)
  })

  it('fails with another key', () => {
    const other = randomBytes(32).toString('base64')

    expect(() => decryptSecret(encryptSecret('secret', key), other)).toThrow()
  })

  it('fails when the data was touched', () => {
    const encrypted = encryptSecret('secret', key)

    expect(() => decryptSecret({ ...encrypted, data: Buffer.from('tamper').toString('base64') }, key)).toThrow()
  })
})
