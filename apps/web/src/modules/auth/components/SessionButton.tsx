import { useSignedIn } from '@/modules/auth/hooks/useSignedIn'
import { authMessages } from '@/modules/auth/messages'
import { useT } from '@/modules/core/lib/i18n'
import { ButtonLink } from '@/modules/core/design-system/ButtonLink'

export function SessionButton() {
  const t = useT(authMessages)
  const { isLoaded, isSignedIn } = useSignedIn()

  if (!isLoaded) return null

  if (isSignedIn) {
    return (
      <ButtonLink to="/" size="sm">
        {t('openApp')}
      </ButtonLink>
    )
  }

  return (
    <ButtonLink to="/sign-in" size="sm" variant="secondary">
      {t('signIn')}
    </ButtonLink>
  )
}
