import { UserProfile } from '@clerk/react'
import { ClerkCard } from '@/modules/auth/components/ClerkCard'
import { WhatsappAlertsPanel } from '@/modules/auth/components/WhatsappAlertsPanel'
import { authMessages } from '@/modules/auth/messages'
import { PageHeader } from '@/modules/core/components/PageHeader'
import { useT } from '@/modules/core/lib/i18n'

const FULL_WIDTH_PROFILE = {
  rootBox: 'w-full',
  cardBox: 'w-full max-w-none shadow-none border border-line',
}

export function AccountPage() {
  const t = useT(authMessages)

  return (
    <>
      <PageHeader title={t('account')} description={t('accountDescription')} />
      <WhatsappAlertsPanel />
      <ClerkCard>
        <UserProfile path="/account" routing="path" appearance={{ elements: FULL_WIDTH_PROFILE }} />
      </ClerkCard>
    </>
  )
}
