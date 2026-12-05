import type { LeadCurrency } from '@/modules/leads/domain/lead'

export interface CrmInfo {
  id: string
  name: string
  status: 'active' | 'inactive'
}

export interface AgreementInfo {
  guaranteedLeadsPerMonth: number
  adSpendCents: number
  monthlyPriceCents: number
  currency: LeadCurrency
}

export const DASHBOARD_SOURCES = Symbol('DashboardSources')

export interface DashboardSources {
  crm(crmId: string): Promise<CrmInfo | null>
  agencyCrms(agencyId: string): Promise<CrmInfo[]>
  agreement(crmId: string): Promise<AgreementInfo | null>
  stages(crmId: string): Promise<{ id: string; name: string }[]>
  intakeErrors(crmId: string, since: Date): Promise<number>
}
