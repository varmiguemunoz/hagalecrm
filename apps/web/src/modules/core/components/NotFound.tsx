import { LuMapPinOff } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'

export function NotFound() {
  const t = useT(coreMessages)

  const homeLink = (
    <ButtonLink to="/" variant="secondary">
      {t('backHome')}
    </ButtonLink>
  )

  return (
    <StateMessage
      headingLevel="h1"
      icon={<LuMapPinOff aria-hidden className="size-5" />}
      title={t('notFoundTitle')}
      body={t('notFoundBody')}
      action={homeLink}
    />
  )
}
