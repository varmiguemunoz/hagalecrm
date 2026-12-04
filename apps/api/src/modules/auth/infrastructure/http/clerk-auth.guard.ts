import { type CanActivate, type ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { SESSION_VERIFIER, type SessionVerifier } from '@/modules/auth/domain/session-verifier'
import { type AuthenticatedRequest, IS_PUBLIC_ROUTE } from '@/shared/infrastructure/http/auth.decorators'

@Injectable()
export class ClerkAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @Inject(SESSION_VERIFIER) private readonly sessions: SessionVerifier,
  ) {}

  async canActivate(context: ExecutionContext) {
    if (this.isPublicRoute(context)) return true

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const token = readBearerToken(request)
    if (!token) throw new UnauthorizedException()

    const userId = await this.sessions.verifyUserId(token)
    if (!userId) throw new UnauthorizedException()

    request.userId = userId
    return true
  }

  private isPublicRoute(context: ExecutionContext) {
    return this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_ROUTE, [context.getHandler(), context.getClass()]) === true
  }
}

function readBearerToken(request: AuthenticatedRequest) {
  const header = request.headers.authorization ?? ''
  const [scheme, token] = header.split(' ')
  return scheme === 'Bearer' ? token : undefined
}
