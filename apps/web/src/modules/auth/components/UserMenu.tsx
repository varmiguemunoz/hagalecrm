import { UserButton } from '@clerk/react'

const RAIL_STYLES = {
  rootBox: 'w-full min-w-0',
  userButtonTrigger: 'w-full min-w-0 justify-start rounded-ui px-2 py-1.5 hover:bg-rail-raised focus-visible:outline-rail-ink',
  userButtonBox: 'min-w-0 flex-row-reverse gap-3',
  userButtonOuterIdentifier: 'min-w-0 text-rail-ink text-sm font-medium truncate',
}

export function UserMenu() {
  return <UserButton showName userProfileMode="navigation" userProfileUrl="/account" appearance={{ elements: RAIL_STYLES }} />
}
