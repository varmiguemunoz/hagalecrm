import { useId } from 'react'
import { LuDownload, LuShare, LuSquarePlus } from 'react-icons/lu'
import { toast } from 'sonner'
import { authMessages } from '@/modules/auth/messages'
import { Badge } from '@/modules/core/design-system/Badge'
import { Button } from '@/modules/core/design-system/Button'
import { useInstallApp } from '@/modules/auth/hooks/useInstallApp'
import { useT } from '@/modules/core/lib/i18n'

export function InstallAppPanel() {
  const t = useT(authMessages)
  const titleId = useId()
  const { platform, install } = useInstallApp()

  const installApp = async () => {
    if (await install()) toast.success(t('installDone'))
  }

  return (
    <section
      id="install-app"
      aria-labelledby={titleId}
      className="mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-ui border border-line p-6"
    >
      <div className="flex max-w-xl flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={titleId} className="title-display text-section-title">
            {t('installApp')}
          </h2>
          {platform === 'installed' && <Badge tone="success">{t('installInstalled')}</Badge>}
        </div>
        {platform === 'installed' && <p className="text-sm text-muted">{t('installInstalledBody')}</p>}
        {platform === 'prompt' && <p className="text-sm text-muted">{t('installPromptBody')}</p>}
        {platform === 'unsupported' && <p className="text-sm text-muted">{t('installUnsupportedBody')}</p>}
        {platform === 'ios' && (
          <ol className="flex flex-col gap-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <LuShare aria-hidden className="size-4 shrink-0 text-ink" />
              {t('installIosShare')}
            </li>
            <li className="flex items-center gap-2">
              <LuSquarePlus aria-hidden className="size-4 shrink-0 text-ink" />
              {t('installIosAdd')}
            </li>
          </ol>
        )}
      </div>
      {platform === 'prompt' && (
        <Button icon={<LuDownload aria-hidden />} onClick={() => void installApp()}>
          {t('installButton')}
        </Button>
      )}
    </section>
  )
}
