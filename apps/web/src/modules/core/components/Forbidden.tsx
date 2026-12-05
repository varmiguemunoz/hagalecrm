import { LuLock } from 'react-icons/lu'
import { StateMessage } from '@/modules/core/components/StateMessage'
import { ButtonLink } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'
import { coreMessages } from '@/modules/core/messages'

export function Forbidden() {
  const t = useT(coreMessages)

  const workspacesLink = (
    <ButtonLink to="/select-workspace" variant="secondary">
      {t('goToMyWorkspaces')}
    </ButtonLink>
  )

  return (
    <StateMessage
      headingLevel="h1"
      icon={<LuLock aria-hidden className="size-5" />}
      title={t('forbiddenTitle')}
      body={t('forbiddenBody')}
      action={workspacesLink}
    />
  )
}
