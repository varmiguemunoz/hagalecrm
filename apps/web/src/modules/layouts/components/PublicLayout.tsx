import { SessionButton } from '@/modules/auth'
import { PublicShell } from '@/modules/core/components/PublicShell'

export function PublicLayout() {
  return <PublicShell headerAction={<SessionButton />} />
}
