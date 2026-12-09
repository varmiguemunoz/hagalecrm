import { useLocale, useT } from '@/modules/core/lib/i18n'
import type { Locale } from '@/modules/core/types/i18n.types'
import { coreMessages } from '@/modules/core/messages'
import { cn } from '@/modules/core/lib/cn'

const LANGUAGES: { locale: Locale; shortName: string; fullName: string }[] = [
  { locale: 'es', shortName: 'ES', fullName: 'Español' },
  { locale: 'en', shortName: 'EN', fullName: 'English' },
]

const ON_PAPER_CLASSES = 'text-muted hover:text-ink aria-pressed:bg-sunken aria-pressed:text-ink'
const ON_RAIL_CLASSES = 'text-rail-muted hover:text-rail-ink aria-pressed:bg-rail-raised aria-pressed:text-rail-ink'

export function LocaleSwitch({ onRail = false }: { onRail?: boolean }) {
  const t = useT(coreMessages)
  const { locale: currentLocale, setLocale } = useLocale()

  return (
    <div role="group" aria-label={t('language')} className="flex gap-1">
      {LANGUAGES.map((language) => (
        <button
          key={language.locale}
          type="button"
          lang={language.locale}
          aria-label={language.fullName}
          aria-pressed={language.locale === currentLocale}
          onClick={() => setLocale(language.locale)}
          className={cn(
            'label-text grid h-8 min-w-8 place-items-center rounded-ui px-2 transition-colors',
            onRail ? ON_RAIL_CLASSES : ON_PAPER_CLASSES,
          )}
        >
          {language.shortName}
        </button>
      ))}
    </div>
  )
}
