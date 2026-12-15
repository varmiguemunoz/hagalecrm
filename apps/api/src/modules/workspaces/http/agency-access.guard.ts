import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { ResolveAgencyAccess } from '@/modules/workspaces/application/resolve-agency-access'
import { readUserId } from '@/core/http/auth.decorators'
import type { WorkspaceRequest } from '@/modules/workspaces/http/workspace-request'

@Injectable()
export class AgencyAccessGuard implements CanActivate {
  constructor(private readonly resolveAgencyAccess: ResolveAgencyAccess) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<WorkspaceRequest>()
    const { agency, role } = await this.resolveAgencyAccess.execute(readUserId(request), String(request.params.agencyId))

    request.access = { kind: 'agency', organization: agency, role }
    return true
  }
}
