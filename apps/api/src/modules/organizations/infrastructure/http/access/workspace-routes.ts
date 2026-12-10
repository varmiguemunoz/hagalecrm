import { applyDecorators, UseGuards } from '@nestjs/common'
import { AgencyAccessGuard } from './agency-access.guard'
import { CrmAccessGuard } from './crm-access.guard'
import { PermissionGuard } from './permission.guard'

export const AgencyRoute = () => applyDecorators(UseGuards(AgencyAccessGuard, PermissionGuard))

export const CrmRoute = () => applyDecorators(UseGuards(CrmAccessGuard, PermissionGuard))
