import { LuDownload } from 'react-icons/lu'
import { MAX_IMPORT_ROWS } from '@/modules/capture/lib/column-mapping'
import { downloadTemplate } from '@/modules/capture/lib/csv-template'
import { captureMessages } from '@/modules/capture/messages'
import { Drawer } from '@/modules/core/components/Drawer'
import { DrawerPanel } from '@/modules/core/components/DrawerPanel'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/lib/format'
import { CsvColumnsTable } from '@/modules/capture/components/CsvColumnsTable'

export function CsvGuideDrawer({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useT(captureMessages)
  const { locale } = useLocale()
  const rules = [
    t('csvGuideRuleContact'),
    t('csvGuideRuleExtra'),
    t('csvGuideRuleSeparator'),
    t('csvGuideRuleEncoding'),
    t('csvGuideRuleLimit', { max: formatNumber(MAX_IMPORT_ROWS, locale) }),
  ]

  return (
    <Drawer isOpen={isOpen} onClose={onClose} label={t('csvGuideTitle')} size="wide">
      <DrawerPanel
        title={t('csvGuideTitle')}
        onClose={onClose}
        footer={
          <Button icon={<LuDownload aria-hidden />} onClick={downloadTemplate}>
            {t('downloadTemplate')}
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <p className="text-muted">{t('csvGuideIntro')}</p>
          <section className="flex flex-col gap-3">
            <h3 className="font-semibold">{t('csvGuideColumns')}</h3>
            <CsvColumnsTable />
          </section>
          <section className="flex flex-col gap-3">
            <h3 className="font-semibold">{t('csvGuideRulesTitle')}</h3>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
              {rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </section>
        </div>
      </DrawerPanel>
    </Drawer>
  )
}
