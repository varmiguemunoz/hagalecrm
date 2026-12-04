import { LuLayoutGrid, LuUserRound } from 'react-icons/lu'
import { navigationMessages } from '@/app/messages'
import type { NavigationItem } from '@/modules/core/components/shell/types'
import { useT } from '@/modules/core/lib/i18n'

export function useNavigationItems(): NavigationItem[] {
  const t = useT(navigationMessages)

  return [
    { path: '/', label: t('home'), icon: <LuLayoutGrid />, matchExactPath: true },
    { path: '/account', label: t('account'), icon: <LuUserRound /> },
  ]
}
