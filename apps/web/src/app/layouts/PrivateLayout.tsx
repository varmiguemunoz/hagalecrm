import { useNavigationItems } from '@/app/useNavigationItems'
import { useRedirectToSignInWhenUnauthorized, UserMenu } from '@/modules/auth'
import { LocaleSwitch } from '@/modules/core/components/LocaleSwitch'
import { AppShell } from '@/modules/core/components/shell/AppShell'

export function PrivateLayout() {
  useRedirectToSignInWhenUnauthorized()
  const navigationItems = useNavigationItems()

  const account = (
    <>
      <UserMenu />
      <LocaleSwitch onRail />
    </>
  )

  return <AppShell navigationItems={navigationItems} account={account} />
}
