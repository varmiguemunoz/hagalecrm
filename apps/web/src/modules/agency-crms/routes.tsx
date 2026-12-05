import type { LoaderFunctionArgs, RouteObject } from 'react-router'
import { agencyCrmsQueries } from '@/modules/agency-crms/hooks/agency-crms.queries'
import { queryClient } from '@/modules/core/lib/query-client'

async function agencyCrmLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(agencyCrmsQueries.detail(params.agencyId ?? '', params.crmId ?? ''))
  return null
}

async function clientAgreementLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(agencyCrmsQueries.clientAgreement(params.crmId ?? ''))
  return null
}

export const agencyCrmsPages: RouteObject[] = [
  {
    path: 'crms',
    lazy: async () => {
      const { AgencyCrmsPage } = await import('@/modules/agency-crms/pages/AgencyCrmsPage')
      return { Component: AgencyCrmsPage }
    },
  },
  {
    path: 'crms/new',
    lazy: async () => {
      const { NewAgencyCrmPage } = await import('@/modules/agency-crms/pages/NewAgencyCrmPage')
      return { Component: NewAgencyCrmPage }
    },
  },
  {
    path: 'crms/:crmId',
    loader: agencyCrmLoader,
    lazy: async () => {
      const { AgencyCrmPage } = await import('@/modules/agency-crms/pages/AgencyCrmPage')
      return { Component: AgencyCrmPage }
    },
  },
  {
    path: 'crms/:crmId/agreement',
    loader: agencyCrmLoader,
    lazy: async () => {
      const { AgreementEditPage } = await import('@/modules/agency-crms/pages/AgreementEditPage')
      return { Component: AgreementEditPage }
    },
  },
]

export const clientAgreementPages: RouteObject[] = [
  {
    path: 'agreement',
    loader: clientAgreementLoader,
    lazy: async () => {
      const { ClientAgreementPage } = await import('@/modules/agency-crms/pages/ClientAgreementPage')
      return { Component: ClientAgreementPage }
    },
  },
]
