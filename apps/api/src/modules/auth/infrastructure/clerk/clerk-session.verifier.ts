import { verifyToken } from '@clerk/backend'
import { Injectable } from '@nestjs/common'
import type { SessionVerifier } from '@/modules/auth/domain/session-verifier'
import { env } from '@/shared/infrastructure/config/env'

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
