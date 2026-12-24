import { useId } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LuDownload, LuFileUp } from 'react-icons/lu'
import { CsvGuideButton } from '@/modules/capture/components/CsvGuideButton'
import { WebhookSection } from '@/modules/capture/components/WebhookSection'
import { useLeadsExport } from '@/modules/capture/hooks/capture.mutations'
import { captureQueries } from '@/modules/capture/hooks/capture.queries'
import { importLeadsPath } from '@/modules/capture/lib/capture-paths'
import { captureMessages } from '@/modules/capture/messages'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { Button } from '@/modules/core/design-system/Button'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { useT } from '@/modules/core/lib/i18n'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'

export function LeadCaptureSection() {
  const t = useT(captureMessages)
  const crm = useCurrentWorkspace()
  const importId = useId()
  const exportId = useId()
  const hasLeads = useQuery(captureQueries.hasLeads(crm.id)).data ?? false
  const leadsExport = useLeadsExport(crm.id, crm.name)

  return (
    <SettingsSection id="capture" title={t('title')} description={t('description')}>
      <WebhookSection crmId={crm.id} />
      <Can permission="crm:leads:transfer">
        <div role="group" aria-labelledby={importId} className="flex flex-col gap-3 border-t border-line pt-6">
          <div className="flex max-w-xl flex-col gap-1">
            <h3 id={importId} className="font-semibold">
              {t('importTitle')}
            </h3>
            <p className="text-sm text-muted">{t('importBody')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink to={importLeadsPath(crm.id)} variant="secondary" icon={<LuFileUp aria-hidden />}>
              {t('startImport')}
            </ButtonLink>
            <CsvGuideButton />
          </div>
        </div>
        {hasLeads && (
          <div role="group" aria-labelledby={exportId} className="flex flex-col gap-3 border-t border-line pt-6">
            <div className="flex max-w-xl flex-col gap-1">
              <h3 id={exportId} className="font-semibold">
                {t('exportTitle')}
              </h3>
              <p className="text-sm text-muted">{t('exportBody')}</p>
            </div>
            <Button
              variant="secondary"
              className="self-start"
              icon={<LuDownload aria-hidden />}
              isLoading={leadsExport.isPending}
              onClick={() => leadsExport.mutate()}
            >
              {t('exportLeads')}
            </Button>
          </div>
        )}
      </Can>
    </SettingsSection>
  )
}
