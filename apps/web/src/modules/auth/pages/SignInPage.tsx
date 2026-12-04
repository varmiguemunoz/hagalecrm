import { SignIn } from '@clerk/react'
import { useSearchParams } from 'react-router'
import { ClerkCard } from '@/modules/auth/components/ClerkCard'
import { safeRedirectPath } from '@/modules/core/utils/safe-redirect-path'

export function SignInPage() {
  const [searchParams] = useSearchParams()
  const redirectPath = safeRedirectPath(searchParams.get('redirect'))
  const signUpUrl = `/sign-up?redirect=${encodeURIComponent(redirectPath)}`

  return (
    <ClerkCard>
      <SignIn path="/sign-in" routing="path" signUpUrl={signUpUrl} forceRedirectUrl={redirectPath} />
    </ClerkCard>
  )
}
