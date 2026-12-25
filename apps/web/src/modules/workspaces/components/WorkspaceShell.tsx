import { UserMenu } from '@/modules/auth'
import { LocaleSwitch } from '@/modules/core/components/LocaleSwitch'
import { NotificationsButton } from '@/modules/notifications'
import { AppShell } from '@/modules/core/components/shell/AppShell'
import type { ComponentType } from 'react'
import type { NavigationItem } from '@/modules/core/types/shell.types'
import { BackToAgencyLink } from '@/modules/workspaces/components/BackToAgencyLink'
import { WorkspaceSwitcher } from '@/modules/workspaces/components/WorkspaceSwitcher'
import { CurrentWorkspaceContext } from '@/modules/workspaces/hooks/current-workspace'
import type { CurrentWorkspace } from '@/modules/workspaces/types/workspaces.types'

interface WorkspaceShellProps {
  workspace: CurrentWorkspace
  navigationItems: NavigationItem[]
  NotificationsFooter?: ComponentType<{ onNavigate: () => void }>
}

export function WorkspaceShell({ workspace, navigationItems, NotificationsFooter }: WorkspaceShellProps) {
  const workspaceControls = (
    <>
      <WorkspaceSwitcher />
      <BackToAgencyLink />
    </>
  )

  const account = (
    <>
      <NotificationsButton Footer={NotificationsFooter} />
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <UserMenu onRail />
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
