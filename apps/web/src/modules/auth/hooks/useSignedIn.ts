import { useAuth } from '@clerk/react'

export function useSignedIn() {
  const { isLoaded, isSignedIn } = useAuth()
  return { isLoaded, isSignedIn: isSignedIn === true }
}
