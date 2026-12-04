import { useQuery } from '@tanstack/react-query'
import { authQueries } from '@/modules/auth'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { dashboardMessages } from '@/modules/dashboard/messages'

export function DashboardPage() {
  const t = useT(dashboardMessages)
  const { data: currentUser } = useQuery(authQueries.currentUser())

  const firstName = currentUser?.name?.split(' ')[0]
  const title = firstName ? t('greeting', { name: firstName }) : t('home')

  return <PageHeader title={title} description={t('description')} />
}
