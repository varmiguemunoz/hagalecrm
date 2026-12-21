import { createClerkClient, verifyToken } from '@clerk/backend'
import { Injectable } from '@nestjs/common'
import { env } from '@/config/env'
import type { UserProfile } from '@/modules/auth/types/user.types'

@Injectable()
class ClerkClient {
  private readonly clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY })

  async getProfile(userId: string): Promise<UserProfile> {
    const user = await this.clerk.users.getUser(userId)
    return {
      email: user.primaryEmailAddress?.emailAddress ?? null,
      name: user.fullName,
      imageUrl: user.imageUrl,
    }
  }

  async verifyUserId(token: string): Promise<string | null> {
    try {
      const payload = await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY, authorizedParties: [env.FRONTEND_URL] })
      return payload.sub
    } catch {
      return null
    }
  }
}

export { ClerkClient }
