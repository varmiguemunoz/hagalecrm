import { useAuth } from '@clerk/react'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'

export function useClearCacheWhenUserChanges() {
  const { isLoaded, userId } = useAuth()
  const queryClient = useQueryClient()
  const previousUserId = useRef(userId)

  useEffect(() => {
    if (!isLoaded) return
    if (previousUserId.current === userId) return

    previousUserId.current = userId
    queryClient.clear()
  }, [isLoaded, userId, queryClient])
}
