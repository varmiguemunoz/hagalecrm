import { createHash, randomBytes } from 'node:crypto'
import type { IntakeKeys } from '@/modules/intake/domain/intake-keys'

const KEY_BYTES = 24
const PREFIX_LENGTH = 10

export class CryptoIntakeKeys implements IntakeKeys {
  create() {
    const key = `hk_${randomBytes(KEY_BYTES).toString('base64url')}`
    return { key, keyHash: this.hash(key), keyPrefix: key.slice(0, PREFIX_LENGTH) }
  }

  hash(key: string) {
    return createHash('sha256').update(key).digest('hex')
  }
}
