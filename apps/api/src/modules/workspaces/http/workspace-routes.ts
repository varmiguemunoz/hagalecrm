import { applyDecorators, UseGuards } from '@nestjs/common'
import { AgencyAccessGuard } from '@/modules/workspaces/http/agency-access.guard'
import { CrmAccessGuard } from '@/modules/workspaces/http/crm-access.guard'
import { PermissionGuard } from '@/modules/workspaces/http/permission.guard'

export const AgencyRoute = () => applyDecorators(UseGuards(AgencyAccessGuard, PermissionGuard))

export const CrmRoute = () => applyDecorators(UseGuards(CrmAccessGuard, PermissionGuard))
