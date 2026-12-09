import type { RouteObject } from 'react-router'
import { agencyCrmLoader, clientAgreementLoader } from '@/modules/agency-crms/loaders/agency-crms.loaders'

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
