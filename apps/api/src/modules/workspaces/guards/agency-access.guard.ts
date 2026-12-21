import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { readUserId } from '@/core/http/auth.decorators'
import { WorkspaceAccessService } from '@/modules/workspaces/services/workspace-access.service'
import type { WorkspaceRequest } from '@/modules/workspaces/types/workspace-request.types'

@Injectable()
class AgencyAccessGuard implements CanActivate {
  constructor(private readonly workspaceAccess: WorkspaceAccessService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<WorkspaceRequest>()
    const { agency, role } = await this.workspaceAccess.resolveAgency(readUserId(request), String(request.params.agencyId))

    request.access = { kind: 'agency', organization: agency, role }
    return true
  }
}

export { AgencyAccessGuard }
