import { UserMenu } from '@/modules/auth'
import { PublicShell } from '@/modules/core/components/PublicShell'
import { RouteError } from '@/modules/core/components/RouteError'

export function WorkspaceErrorPage() {
  return (
    <PublicShell headerAction={<UserMenu />}>
      <RouteError />
    </PublicShell>
  )
}
