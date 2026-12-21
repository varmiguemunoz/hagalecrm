import { Injectable } from '@nestjs/common'
import { createHash, randomBytes } from 'node:crypto'

const TOKEN_BYTES = 32

@Injectable()
class InvitationTokensService {
  create() {
    const token = randomBytes(TOKEN_BYTES).toString('base64url')
    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string) {
    return createHash('sha256').update(token).digest('hex')
  }
}

export { InvitationTokensService }
