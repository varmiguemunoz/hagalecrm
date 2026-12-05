import { LuDownload } from 'react-icons/lu'
import { COLUMN_ALIASES, LEAD_COLUMNS, type LeadColumn, MAX_IMPORT_ROWS } from '@/modules/capture/lib/column-mapping'
import { downloadTemplate } from '@/modules/capture/lib/csv-template'
import { captureMessages } from '@/modules/capture/messages'
import { Drawer } from '@/modules/core/components/Drawer'
import { DrawerPanel } from '@/modules/core/components/DrawerPanel'
import { Button } from '@/modules/core/design-system/Button'
import { useLocale, useT } from '@/modules/core/lib/i18n'
import { formatNumber } from '@/modules/core/utils/format'

const CONTACT_COLUMNS: LeadColumn[] = ['phone', 'email']

function ColumnsTable() {
  const t = useT(captureMessages)
  const requiredOf = (column: LeadColumn) => {
    if (column === 'name') return t('csvGuideNameRequired')
    return CONTACT_COLUMNS.includes(column) ? t('csvGuideContactRequired') : t('csvGuideOptional')
  }

  return (
    <div className="overflow-x-auto rounded-ui border border-line">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t('csvGuideColumns')}</caption>
        <thead className="bg-paper">
          <tr className="border-b border-line">
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideField')}
            </th>
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideNames')}
            </th>
            <th scope="col" className="label-text px-3 py-2 text-start font-normal text-muted">
              {t('csvGuideRequired')}
            </th>
          </tr>
        </thead>
        <tbody>
          {LEAD_COLUMNS.map((column) => (
            <tr key={column} className="border-b border-line align-top last:border-0">
              <th scope="row" className="px-3 py-2 text-start font-semibold whitespace-nowrap">
                {t(column)}
              </th>
              <td className="px-3 py-2 font-mono text-xs text-muted">{COLUMN_ALIASES[column].slice(0, 4).join(', ')}</td>
              <td className="px-3 py-2 whitespace-nowrap">{requiredOf(column)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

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
            <ColumnsTable />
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
