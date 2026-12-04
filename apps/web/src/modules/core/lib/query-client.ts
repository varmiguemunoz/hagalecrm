import { QueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'

const STATUSES_WORTH_NO_RETRY = [400, 401, 402, 403, 404, 409]
const MAX_RETRIES = 2

function shouldRetry(failureCount: number, error: Error) {
  const status = isAxiosError(error) ? error.response?.status : undefined
  if (status && STATUSES_WORTH_NO_RETRY.includes(status)) return false
  return failureCount < MAX_RETRIES
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: shouldRetry,
    },
  },
})
