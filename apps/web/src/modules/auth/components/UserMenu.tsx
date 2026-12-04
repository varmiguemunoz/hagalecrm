import { UserButton } from '@clerk/react'

const railStyles = {
  rootBox: 'w-full',
  userButtonTrigger: 'w-full justify-start rounded-ui px-2 py-1.5 hover:bg-rail-raised focus-visible:outline-rail-ink',
  userButtonBox: 'flex-row-reverse gap-3',
  userButtonOuterIdentifier: 'text-rail-ink text-sm font-medium truncate',
}

export function UserMenu() {
  return <UserButton showName userProfileMode="navigation" userProfileUrl="/account" appearance={{ elements: railStyles }} />
}
