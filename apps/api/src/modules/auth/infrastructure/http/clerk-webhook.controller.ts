import type { UserJSON } from '@clerk/backend'
import { verifyWebhook } from '@clerk/backend/webhooks'
import { BadRequestException, Controller, HttpCode, Post, type RawBodyRequest, Req } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import { SkipThrottle } from '@nestjs/throttler'
import type { Request as ExpressRequest } from 'express'
import { SyncUser } from '@/modules/auth/application/sync-user'
import type { UserProfile } from '@/modules/auth/domain/user'
import { env } from '@/shared/infrastructure/config/env'
import { Public } from '@/shared/infrastructure/http/auth.decorators'

@Public()
@SkipThrottle()
@ApiTags('Webhooks')
@Controller('webhooks/clerk')
export class ClerkWebhookController {
  constructor(private readonly syncUser: SyncUser) {}

  @ApiContract({
    summary: 'Receive user events from Clerk',
    description: 'Clerk signs every call. Calls without a valid signature are rejected.',
    isPublic: true,
  })
  @Post()
  @HttpCode(200)
  async handle(@Req() request: RawBodyRequest<ExpressRequest>) {
    const event = await this.verify(request)

    if (event.type === 'user.created' || event.type === 'user.updated') {
      await this.syncUser.saveProfile(event.data.id, toUserProfile(event.data))
    }

    if (event.type === 'user.deleted' && event.data.id) {
      await this.syncUser.remove(event.data.id)
    }

    return { received: true }
  }

  private async verify(request: RawBodyRequest<ExpressRequest>) {
    try {
      return await verifyWebhook(toFetchRequest(request), { signingSecret: env.CLERK_WEBHOOK_SIGNING_SECRET })
    } catch {
      throw new BadRequestException('Invalid webhook signature')
    }
  }
}

function toUserProfile(user: UserJSON): UserProfile {
  const primaryEmail = user.email_addresses.find((email) => email.id === user.primary_email_address_id)
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ')

  return {
    email: primaryEmail?.email_address ?? null,
    name: fullName || null,
    imageUrl: user.image_url,
  }
}

function toFetchRequest(request: RawBodyRequest<ExpressRequest>): Request {
  const headers = new Headers()
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === 'string') headers.set(name, value)
  }

  const body = request.rawBody ? new Uint8Array(request.rawBody) : null
  return new Request(`http://localhost${request.originalUrl}`, { method: 'POST', headers, body })
}
