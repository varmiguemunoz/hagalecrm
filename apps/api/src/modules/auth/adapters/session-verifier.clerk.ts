import { verifyToken } from '@clerk/backend'
import { Injectable } from '@nestjs/common'
import type { SessionVerifier } from '@/modules/auth/ports/session-verifier'
import { env } from '@/config/env'

@Injectable()
export class ClerkSessionVerifier implements SessionVerifier {
  async verifyUserId(token: string) {
    try {
      const payload = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY, authorizedParties: [env.FRONTEND_URL] })
      return payload.sub
    } catch {
      return null
    }
  }
}
