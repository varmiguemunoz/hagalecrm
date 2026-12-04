import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { httpEvents, UNAUTHORIZED_EVENT } from '@/modules/core/lib/http'

export function useRedirectToSignInWhenUnauthorized() {
  const navigate = useNavigate()
  const location = useLocation()
  const currentPath = location.pathname + location.search

  useEffect(() => {
    const goToSignIn = () => {
      navigate(`/sign-in?redirect=${encodeURIComponent(currentPath)}`, { replace: true })
    }

    httpEvents.addEventListener(UNAUTHORIZED_EVENT, goToSignIn)
    return () => httpEvents.removeEventListener(UNAUTHORIZED_EVENT, goToSignIn)
  }, [navigate, currentPath])
}
