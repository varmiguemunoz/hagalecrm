import { createClerkClient } from '@clerk/backend'
import { Injectable } from '@nestjs/common'
import type { IdentityProvider } from '@/modules/auth/domain/identity-provider'
import { env } from '@/shared/infrastructure/config/env'

@Injectable()
export class ClerkIdentityProvider implements IdentityProvider {
  private readonly clerk = createClerkClient({ secretKey: env.CLERK_SECRET_KEY })

  async getProfile(userId: string) {
    const user = await this.clerk.users.getUser(userId)
    return {
      email: user.primaryEmailAddress?.emailAddress ?? null,
      name: user.fullName,
      imageUrl: user.imageUrl,
    }
  }
}
