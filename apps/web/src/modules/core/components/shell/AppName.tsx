import { Link } from 'react-router'
import { appConfig } from '@/modules/core/lib/app-config'

export function AppName({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="title-display rounded-ui px-2 text-xl">
      {appConfig.name}
    </Link>
  )
}
