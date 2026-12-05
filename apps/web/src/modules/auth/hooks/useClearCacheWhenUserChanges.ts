import { useAuth } from '@clerk/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

const NOT_LOADED_YET = Symbol('notLoadedYet')

export function useClearCacheWhenUserChanges() {
  const { isLoaded, userId } = useAuth()
  const queryClient = useQueryClient()
  const previousUserId = useRef<string | null | typeof NOT_LOADED_YET>(NOT_LOADED_YET)

  useEffect(() => {
    if (!isLoaded) return

    const currentUserId = userId ?? null
    const isFirstLoad = previousUserId.current === NOT_LOADED_YET
    const hasChanged = previousUserId.current !== currentUserId
    previousUserId.current = currentUserId

    if (!isFirstLoad && hasChanged) queryClient.clear()
  }, [isLoaded, userId, queryClient])
}
