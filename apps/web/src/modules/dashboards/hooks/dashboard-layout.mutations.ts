import type { DashboardBlock } from '@hagalecrm/shared'
import { useMutation } from '@tanstack/react-query'
import { queryClient } from '@/modules/core/lib/query-client'
import { dashboardsService } from '@/modules/dashboards/services/dashboards.service'

async function refreshDashboard(crmId: string) {
  await queryClient.invalidateQueries({ queryKey: ['dashboards', 'crm', crmId] })
}

export function useSaveDashboardLayout(crmId: string) {
  return useMutation({
    mutationFn: (blocks: DashboardBlock[]) => dashboardsService.saveLayout(crmId, blocks),
    onSuccess: () => refreshDashboard(crmId),
  })
}

export function useResetDashboardLayout(crmId: string) {
  return useMutation({
    mutationFn: () => dashboardsService.resetLayout(crmId),
    onSuccess: () => refreshDashboard(crmId),
  })
}
