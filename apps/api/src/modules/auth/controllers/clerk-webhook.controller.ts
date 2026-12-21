import { verifyWebhook } from '@clerk/backend/webhooks'
import { BadRequestException, Controller, HttpCode, Post, type RawBodyRequest, Req } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { SkipThrottle } from '@nestjs/throttler'
import type { Request as ExpressRequest } from 'express'
import { env } from '@/config/env'
import { ApiContract } from '@/core/http/api-contract.decorator'
import { Public } from '@/core/http/auth.decorators'
import { toFetchRequest } from '@/modules/auth/helpers/fetch-request.helper'
import { toUserProfile } from '@/modules/auth/helpers/clerk-user.helper'
import { UsersService } from '@/modules/auth/services/users.service'

@Public()
@SkipThrottle()
@ApiTags('Webhooks')
@Controller('webhooks/clerk')
class ClerkWebhookController {
  constructor(private readonly users: UsersService) {}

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
      await this.users.saveProfile(event.data.id, toUserProfile(event.data))
    }

    if (event.type === 'user.deleted' && event.data.id) {
      await this.users.remove(event.data.id)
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

export { ClerkWebhookController }
