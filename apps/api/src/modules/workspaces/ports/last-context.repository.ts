import type { WorkspaceRef } from '@/modules/workspaces/domain/workspace-ref'

export const LAST_CONTEXT_REPOSITORY = Symbol('LastContextRepository')

export interface LastContextRepository {
  find(userId: string): Promise<WorkspaceRef | null>
  save(userId: string, workspace: WorkspaceRef): Promise<void>
}
