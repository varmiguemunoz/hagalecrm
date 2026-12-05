import type { LoaderFunctionArgs, RouteObject } from 'react-router'
import { queryClient } from '@/modules/core/lib/query-client'
import { directoryQueries } from '@/modules/directory/hooks/directory.queries'

async function contactLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(directoryQueries.contact(params.crmId ?? '', params.contactId ?? ''))
  return null
}

async function companyLoader({ params }: LoaderFunctionArgs) {
  await queryClient.ensureQueryData(directoryQueries.company(params.crmId ?? '', params.companyId ?? ''))
  return null
}

export const directoryPages: RouteObject[] = [
  {
    path: 'contacts/:contactId',
    loader: contactLoader,
    lazy: async () => {
      const { ContactPage } = await import('@/modules/directory/pages/ContactPage')
      return { Component: ContactPage }
    },
  },
  {
    path: 'companies/:companyId',
    loader: companyLoader,
    lazy: async () => {
      const { CompanyPage } = await import('@/modules/directory/pages/CompanyPage')
      return { Component: CompanyPage }
    },
  },
]
