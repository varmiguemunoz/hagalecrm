import { applyDecorators, UseGuards } from '@nestjs/common'
import { AgencyAccessGuard } from '@/modules/workspaces/guards/agency-access.guard'
import { CrmAccessGuard } from '@/modules/workspaces/guards/crm-access.guard'
import { PermissionGuard } from '@/modules/workspaces/guards/permission.guard'

const AgencyRoute = () => applyDecorators(UseGuards(AgencyAccessGuard, PermissionGuard))

const CrmRoute = () => applyDecorators(UseGuards(CrmAccessGuard, PermissionGuard))

export { AgencyRoute, CrmRoute }
