import { createParamDecorator, type ExecutionContext, SetMetadata, UnauthorizedException } from '@nestjs/common'
import type { Request } from 'express'

export const IS_PUBLIC_ROUTE = 'isPublicRoute'

export type AuthenticatedRequest = Request & { userId?: string }

export const Public = () => SetMetadata(IS_PUBLIC_ROUTE, true)

export function readUserId(request: AuthenticatedRequest) {
  if (!request.userId) throw new UnauthorizedException()
  return request.userId
}

export const CurrentUserId = createParamDecorator((_: unknown, context: ExecutionContext): string => {
  return readUserId(context.switchToHttp().getRequest<AuthenticatedRequest>())
})
