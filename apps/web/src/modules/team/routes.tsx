import type { RouteObject } from 'react-router'

export const invitationRoutes: RouteObject[] = [
  {
    path: 'invitations/:token',
    lazy: async () => {
      const { InvitationPage } = await import('@/modules/team/pages/InvitationPage')
      return { Component: InvitationPage }
    },
  },
]

export const agencyTeamPages: RouteObject[] = [
  {
    path: 'team',
    lazy: async () => {
      const { AgencyTeamPage } = await import('@/modules/team/pages/AgencyTeamPage')
      return { Component: AgencyTeamPage }
    },
  },
]

export const crmUsersPages: RouteObject[] = [
  {
    path: 'users',
    lazy: async () => {
      const { CrmUsersPage } = await import('@/modules/team/pages/CrmUsersPage')
      return { Component: CrmUsersPage }
    },
  },
]
