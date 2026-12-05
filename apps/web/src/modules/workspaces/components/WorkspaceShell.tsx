import { UserMenu } from '@/modules/auth'
import { LocaleSwitch } from '@/modules/core/components/LocaleSwitch'
import { NotificationsButton } from '@/modules/notifications'
import { AppShell } from '@/modules/core/components/shell/AppShell'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { BackToAgencyLink } from '@/modules/workspaces/components/BackToAgencyLink'
import { WorkspaceSwitcher } from '@/modules/workspaces/components/WorkspaceSwitcher'
import { type CurrentWorkspace, CurrentWorkspaceContext } from '@/modules/workspaces/hooks/current-workspace'

interface WorkspaceShellProps {
  workspace: CurrentWorkspace
  navigationItems: NavigationItem[]
}

export function WorkspaceShell({ workspace, navigationItems }: WorkspaceShellProps) {
  const workspaceControls = (
    <>
      <WorkspaceSwitcher />
      <BackToAgencyLink />
    </>
  )

  const account = (
    <>
      <NotificationsButton />
      <div className="flex items-center justify-between gap-2">
        <UserMenu />
        <LocaleSwitch onRail />
      </div>
    </>
  )

  return (
    <CurrentWorkspaceContext value={workspace}>
      <AppShell
        key={workspace.id}
        navigationItems={navigationItems}
        workspace={workspaceControls}
        workspaceName={workspace.name}
        account={account}
      />
    </CurrentWorkspaceContext>
  )
}
