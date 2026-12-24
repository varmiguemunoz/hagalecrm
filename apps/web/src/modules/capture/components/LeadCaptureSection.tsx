import { useId } from 'react'
import { LuFileUp } from 'react-icons/lu'
import { CsvGuideButton } from '@/modules/capture/components/CsvGuideButton'
import { WebhookSection } from '@/modules/capture/components/WebhookSection'
import { importLeadsPath } from '@/modules/capture/lib/capture-paths'
import { captureMessages } from '@/modules/capture/messages'
import { SettingsSection } from '@/modules/core/components/SettingsSection'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'
import { useT } from '@/modules/core/lib/i18n'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'

export function LeadCaptureSection() {
  const t = useT(captureMessages)
  const crm = useCurrentWorkspace()
  const importId = useId()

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
      </Can>
    </SettingsSection>
  )
}
