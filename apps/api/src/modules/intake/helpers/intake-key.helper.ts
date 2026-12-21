import { createHash, randomBytes } from 'node:crypto'

const KEY_BYTES = 24
const PREFIX_LENGTH = 10

function hashIntakeKey(key: string) {
  return createHash('sha256').update(key).digest('hex')
}

function createIntakeKey() {
  const key = `hk_${randomBytes(KEY_BYTES).toString('base64url')}`
  return { key, keyHash: hashIntakeKey(key), keyPrefix: key.slice(0, PREFIX_LENGTH) }
}

export { createIntakeKey, hashIntakeKey }
