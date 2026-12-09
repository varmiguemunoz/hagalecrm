import type { RouteObject } from 'react-router'
import { contactLoader, companyLoader } from '@/modules/directory/loaders/directory.loaders'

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
