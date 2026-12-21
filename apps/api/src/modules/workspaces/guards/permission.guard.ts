import { can, type Permission } from '@hagalecrm/shared'
import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { DomainError } from '@/core/errors/domain-error'
import { REQUIRED_PERMISSION } from '@/modules/workspaces/decorators/require-permission.decorator'
import type { WorkspaceRequest } from '@/modules/workspaces/types/workspace-request.types'

@Injectable()
class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const permission = this.reflector.getAllAndOverride<Permission | undefined>(REQUIRED_PERMISSION, [
      context.getHandler(),
      context.getClass(),
    ])
    if (!permission) return true

    const { access } = context.switchToHttp().getRequest<WorkspaceRequest>()
    if (!access || !can(access.role, permission)) throw new DomainError('FORBIDDEN', 'Your role does not allow this action')

    return true
  }
}

export { PermissionGuard }
