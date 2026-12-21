import { WEBHOOK_FIELDS, WEBHOOK_EXAMPLE_JSON } from '@/modules/capture/lib/webhook-guide'
import { captureMessages } from '@/modules/capture/messages'
import { CopyButton } from '@/modules/core/components/CopyButton'
import { Drawer } from '@/modules/core/components/Drawer'
import { DrawerPanel } from '@/modules/core/components/DrawerPanel'
import { useT } from '@/modules/core/lib/i18n'

export function WebhookGuideDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useT(captureMessages)
  const steps = [t('webhookGuideStep1'), t('webhookGuideStep2'), t('webhookGuideStep3'), t('webhookGuideStep4')]

  return (
    <Drawer isOpen={isOpen} onClose={onClose} label={t('webhookGuideTitle')} size="wide">
      <DrawerPanel title={t('webhookGuideTitle')} onClose={onClose}>
        <div className="flex flex-col gap-7">
          <section className="flex flex-col gap-3">
            <h3 className="font-semibold">{t('webhookGuideStepsTitle')}</h3>
            <ol className="flex list-decimal flex-col gap-2 pl-5 text-sm">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>
          <section className="flex flex-col gap-3">
            <h3 className="font-semibold">{t('webhookGuideFieldsTitle')}</h3>
            <dl className="flex flex-col divide-y divide-line rounded-ui border border-line text-sm">
              {WEBHOOK_FIELDS.map((field) => (
                <div key={field.label} className="flex flex-col gap-1 px-3 py-2.5">
                  <dt className="font-semibold">{t(field.label)}</dt>
                  <dd className="font-mono text-xs text-muted">{field.names}</dd>
                </div>
              ))}
            </dl>
            <p className="text-sm text-muted">{t('webhookGuideExtra')}</p>
            <p className="text-sm text-muted">{t('webhookGuideRequired')}</p>
            <p className="text-sm text-muted">{t('webhookGuideNested')}</p>
          </section>
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">{t('webhookGuideExampleTitle')}</h3>
              <CopyButton text={WEBHOOK_EXAMPLE_JSON} />
            </div>
            <pre className="overflow-x-auto rounded-ui bg-paper p-4 font-mono text-xs text-ink">{WEBHOOK_EXAMPLE_JSON}</pre>
          </section>
        </div>
      </DrawerPanel>
    </Drawer>
  )
}
