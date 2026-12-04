import { useSignedIn } from '@/modules/auth/hooks/useSignedIn'
import { authMessages } from '@/modules/auth/messages'
import { ButtonLink } from '@/modules/core/design-system/Button'
import { useT } from '@/modules/core/lib/i18n'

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
