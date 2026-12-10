import { can, type Permission } from '@hagalecrm/shared'
import { type CanActivate, type ExecutionContext, Injectable, SetMetadata } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { DomainError } from '@/shared/domain/domain-error'
import type { WorkspaceRequest } from './workspace-request'

const REQUIRED_PERMISSION = 'requiredPermission'

export const RequirePermission = (permission: Permission) => SetMetadata(REQUIRED_PERMISSION, permission)

@Injectable()
export class PermissionGuard implements CanActivate {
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
