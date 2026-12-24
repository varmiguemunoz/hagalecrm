import type { DashboardLayout as DashboardLayoutResponse, Role } from '@hagalecrm/shared'
import { visibleBlocks } from '@/modules/dashboards/helpers/dashboard-blocks.helper'
import type { DashboardLayout } from '@/modules/dashboards/types/dashboard-layout.types'

function toDashboardLayout({ blocks, isCustom }: DashboardLayout, role: Role): DashboardLayoutResponse {
  return { blocks: visibleBlocks(role, blocks), isCustom }
}

export { toDashboardLayout }
