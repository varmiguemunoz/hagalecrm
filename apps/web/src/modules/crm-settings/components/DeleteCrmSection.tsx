import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { LuTrash2 } from 'react-icons/lu'
import { captureQueries, useLeadsExport } from '@/modules/capture'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { DeleteCrmDialog } from '@/modules/crm-settings/components/DeleteCrmDialog'
import { useDeleteCrm } from '@/modules/crm-settings/hooks/crm-settings.mutations'
import { crmSettingsMessages } from '@/modules/crm-settings/messages'
import { useCurrentWorkspace } from '@/modules/workspaces'

export function DeleteCrmSection() {
  const t = useT(crmSettingsMessages)
  const crm = useCurrentWorkspace()
  const [isConfirming, setIsConfirming] = useState(false)
  const hasLeads = useQuery(captureQueries.hasLeads(crm.id)).data ?? false
  const leadsExport = useLeadsExport(crm.id, crm.name)
  const deleteCrm = useDeleteCrm(crm)

  const remove = async (downloadFirst: boolean) => {
    if (downloadFirst) await leadsExport.mutateAsync()
    deleteCrm.mutate()
  }

  return (
    <SettingsSection title={t('dangerTitle')} description={t('dangerBody')}>
      <Button variant="danger" className="self-start" icon={<LuTrash2 aria-hidden />} onClick={() => setIsConfirming(true)}>
        {t('deleteCrm')}
      </Button>
      <DeleteCrmDialog
        isOpen={isConfirming}
        crmName={crm.name}
        hasLeads={hasLeads}
        isDeleting={leadsExport.isPending || deleteCrm.isPending}
        onDelete={(downloadFirst) => void remove(downloadFirst).catch(() => undefined)}
        onClose={() => setIsConfirming(false)}
      />
    </SettingsSection>
  )
}
