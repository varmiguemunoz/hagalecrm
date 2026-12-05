import { QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { previewQueryClient } from '@/modules/dev-preview/lib/sample-workspaces'

export function WithSampleData({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={previewQueryClient}>{children}</QueryClientProvider>
}
