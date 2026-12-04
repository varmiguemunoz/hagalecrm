import { createParamDecorator, type ExecutionContext, SetMetadata, UnauthorizedException } from '@nestjs/common'
import type { Request } from 'express'

export const IS_PUBLIC_ROUTE = 'isPublicRoute'

export type AuthenticatedRequest = Request & { userId?: string }

export const Public = () => SetMetadata(IS_PUBLIC_ROUTE, true)

export const CurrentUserId = createParamDecorator((_: unknown, context: ExecutionContext): string => {
  const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
  if (!request.userId) throw new UnauthorizedException()
  return request.userId
})
