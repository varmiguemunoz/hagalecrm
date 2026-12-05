import { Outlet } from 'react-router'
import { useRedirectToSignInWhenUnauthorized } from '@/modules/auth'

export function PrivateLayout() {
  useRedirectToSignInWhenUnauthorized()
  return <Outlet />
}
