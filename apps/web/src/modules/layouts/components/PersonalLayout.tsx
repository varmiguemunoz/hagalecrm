import { UserMenu } from '@/modules/auth'
import { PublicShell } from '@/modules/core/components/PublicShell'

export function PersonalLayout() {
  return <PublicShell headerAction={<UserMenu />} />
}
