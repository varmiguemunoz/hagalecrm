import { SignUp } from '@clerk/react'
import { useSearchParams } from 'react-router'
import { ClerkCard } from '@/modules/auth/components/ClerkCard'
import { safeRedirectPath } from '@/modules/core/utils/safe-redirect-path'

export function SignUpPage() {
  const [searchParams] = useSearchParams()
  const redirectPath = safeRedirectPath(searchParams.get('redirect'))
  const signInUrl = `/sign-in?redirect=${encodeURIComponent(redirectPath)}`

  return (
    <ClerkCard>
      <SignUp path="/sign-up" routing="path" signInUrl={signInUrl} forceRedirectUrl={redirectPath} />
    </ClerkCard>
  )
}
