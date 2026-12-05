import { LuLayoutGrid } from 'react-icons/lu'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { useT } from '@/modules/core/lib/i18n'
import { workspacesMessages } from '@/modules/workspaces/messages'

export function useOverviewItem(path: string): NavigationItem {
  const t = useT(workspacesMessages)
  return { path, label: t('overview'), icon: <LuLayoutGrid />, matchExactPath: true }
}
