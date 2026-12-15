import { type DashboardQuery } from '@hagalecrm/shared'

export const requestOf = ({ from, to, timeZone }: DashboardQuery) => ({
  period: { from: new Date(from), to: new Date(to) },
  timeZone,
  now: new Date(),
})
