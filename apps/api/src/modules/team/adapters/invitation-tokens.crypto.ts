import { Injectable } from '@nestjs/common'
import { createHash, randomBytes } from 'node:crypto'
import type { InvitationTokens } from '@/modules/team/ports/invitation-token'

const TOKEN_BYTES = 32

@Injectable()
export class CryptoInvitationTokens implements InvitationTokens {
  create() {
    const token = randomBytes(TOKEN_BYTES).toString('base64url')
    return { token, tokenHash: this.hash(token) }
  }

  hash(token: string) {
    return createHash('sha256').update(token).digest('hex')
  }
}
