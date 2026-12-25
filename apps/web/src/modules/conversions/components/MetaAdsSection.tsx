import { useQuery } from '@tanstack/react-query'
import { LuRotateCcw } from 'react-icons/lu'
import { MetaAdsConnection } from '@/modules/conversions/components/MetaAdsConnection'
import { conversionsQueries } from '@/modules/conversions/hooks/conversions.queries'
import { conversionsMessages } from '@/modules/conversions/messages'
import { MetaAdsSkeleton } from '@/modules/conversions/skeletons/MetaAdsSkeleton'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function MetaAdsSection() {
  const t = useT(conversionsMessages)
  const crm = useCurrentWorkspace()
  const statusQuery = useQuery(conversionsQueries.metaStatus(crm.id))

  return (
    <SettingsSection title={t('title')} description={t('description')}>
      {statusQuery.isPending && <MetaAdsSkeleton />}
      {statusQuery.isError && (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-danger">
          {t('loadFailed')}
          <Button variant="secondary" size="sm" icon={<LuRotateCcw aria-hidden />} onClick={() => void statusQuery.refetch()}>
            {t('retry')}
          </Button>
        </div>
      )}
      {statusQuery.data && <MetaAdsConnection crmId={crm.id} status={statusQuery.data} />}
    </SettingsSection>
  )
}
