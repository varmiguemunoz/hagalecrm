import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import type { EncryptedSecret } from '@/modules/conversions/types/meta-conversions.types'

const SECRETS_KEY = Symbol('SecretsKey')
const ALGORITHM = 'aes-256-gcm'
const IV_BYTES = 12
const TAG_BYTES = 16

function encryptSecret(plainText: string, key: string): EncryptedSecret {
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGORITHM, Buffer.from(key, 'base64'), iv, { authTagLength: TAG_BYTES })
  const data = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()])

  return { iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), data: data.toString('base64') }
}

function decryptSecret({ iv, tag, data }: EncryptedSecret, key: string) {
  const decipher = createDecipheriv(ALGORITHM, Buffer.from(key, 'base64'), Buffer.from(iv, 'base64'), { authTagLength: TAG_BYTES })
  decipher.setAuthTag(Buffer.from(tag, 'base64'))

  return Buffer.concat([decipher.update(Buffer.from(data, 'base64')), decipher.final()]).toString('utf8')
}

export { decryptSecret, encryptSecret, SECRETS_KEY }
