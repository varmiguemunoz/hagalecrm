import { createParamDecorator, type ExecutionContext, InternalServerErrorException } from '@nestjs/common'
import type { AgencyRequestAccess, CrmRequestAccess, WorkspaceRequest } from '@/modules/workspaces/http/workspace-request'

export const CurrentAgencyAccess = createParamDecorator((_: unknown, context: ExecutionContext): AgencyRequestAccess => {
  const access = context.switchToHttp().getRequest<WorkspaceRequest>().access
  if (access?.kind !== 'agency') throw new InternalServerErrorException('Route is missing @AgencyRoute()')
  return access
})

export const CurrentCrmAccess = createParamDecorator((_: unknown, context: ExecutionContext): CrmRequestAccess => {
  const access = context.switchToHttp().getRequest<WorkspaceRequest>().access
  if (access?.kind !== 'crm') throw new InternalServerErrorException('Route is missing @CrmRoute()')
  return access
})
