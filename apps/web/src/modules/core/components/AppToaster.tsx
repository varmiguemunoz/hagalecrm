import { LuCircleAlert, LuCircleCheck, LuInfo, LuTriangleAlert } from 'react-icons/lu'
import { Toaster } from 'sonner'
import { Spinner } from '@/modules/core/design-system/Spinner'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

const TOAST_ICONS = {
  success: <LuCircleCheck aria-hidden className="size-5 text-success" />,
  error: <LuCircleAlert aria-hidden className="size-5 text-danger" />,
  warning: <LuTriangleAlert aria-hidden className="size-5 text-warning" />,
  info: <LuInfo aria-hidden className="size-5 text-muted" />,
  loading: <Spinner className="size-5 text-muted" />,
}

const TOAST_CLASS_NAMES = {
  toast:
    'flex w-(--width) items-start gap-3 rounded-ui border border-line-strong bg-surface p-4 text-sm text-ink shadow-[0_12px_40px_var(--app-shadow-color)]',
  icon: 'relative mt-px size-5 shrink-0',
  content: 'flex min-w-0 flex-1 flex-col gap-1',
  title: 'font-semibold',
  description: 'text-muted',
  actionButton: 'shrink-0 rounded-ui bg-accent px-3 py-1.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover',
  cancelButton: 'shrink-0 rounded-ui px-3 py-1.5 text-sm font-semibold text-muted hover:bg-sunken hover:text-ink',
}

export function AppToaster() {
  const t = useT(coreMessages)

  return (
    <Toaster
      theme="dark"
      position="bottom-right"
      containerAriaLabel={t('notifications')}
      icons={TOAST_ICONS}
      toastOptions={{ unstyled: true, classNames: TOAST_CLASS_NAMES }}
    />
  )
}
