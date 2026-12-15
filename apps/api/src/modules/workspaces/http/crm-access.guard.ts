import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { ResolveCrmAccess } from '@/modules/workspaces/application/resolve-crm-access'
import { readUserId } from '@/core/http/auth.decorators'
import type { WorkspaceRequest } from '@/modules/workspaces/http/workspace-request'

@Injectable()
export class CrmAccessGuard implements CanActivate {
  constructor(private readonly resolveCrmAccess: ResolveCrmAccess) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<WorkspaceRequest>()
    const { crm, role } = await this.resolveCrmAccess.execute(readUserId(request), String(request.params.crmId))

    request.access = { kind: 'crm', organization: crm, role }
    return true
  }
}
