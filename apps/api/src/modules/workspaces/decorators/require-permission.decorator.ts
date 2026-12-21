import type { Permission } from '@hagalecrm/shared'
import { SetMetadata } from '@nestjs/common'

const REQUIRED_PERMISSION = 'requiredPermission'

const RequirePermission = (permission: Permission) => SetMetadata(REQUIRED_PERMISSION, permission)

export { REQUIRED_PERMISSION, RequirePermission }
