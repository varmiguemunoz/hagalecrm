import { useId } from 'react'
import { LuFileUp } from 'react-icons/lu'
import { CsvGuideButton } from '@/modules/capture/components/CsvGuideButton'
import { IntakeEventsTable } from '@/modules/capture/components/IntakeEventsTable'
import { WebhookSection } from '@/modules/capture/components/WebhookSection'
import { importLeadsPath } from '@/modules/capture/lib/capture-paths'
import { captureMessages } from '@/modules/capture/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'
import { Can, useCurrentWorkspace } from '@/modules/workspaces'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'

export function CapturePage() {
  const t = useT(captureMessages)
  const crm = useCurrentWorkspace()
  const importId = useId()
  const eventsId = useId()

  return (
    <>
      <PageHeader title={t('title')} description={t('description')} />
      <div className="flex flex-col gap-14">
        <Can permission="crm:settings:manage">
          <WebhookSection crmId={crm.id} />
        </Can>
        <Can permission="crm:leads:transfer">
          <section aria-labelledby={importId} className="flex max-w-2xl flex-col items-start gap-3">
            <h2 id={importId} className="title-display text-section-title">
              {t('importTitle')}
            </h2>
            <p className="text-muted">{t('importBody')}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink to={importLeadsPath(crm.id)} variant="secondary" icon={<LuFileUp aria-hidden />}>
                {t('startImport')}
              </ButtonLink>
              <CsvGuideButton />
            </div>
          </section>
        </Can>
        <section aria-labelledby={eventsId} className="flex flex-col gap-3">
          <div>
            <h2 id={eventsId} className="title-display text-section-title">
              {t('eventsTitle')}
            </h2>
            <p className="mt-1 text-muted">{t('eventsBody')}</p>
          </div>
          <IntakeEventsTable crmId={crm.id} />
        </section>
      </div>
    </>
  )
}
