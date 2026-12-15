import type { WorkspaceMember } from '@/modules/workspaces/domain/workspace-member'

export const WORKSPACE_MEMBERS = Symbol('WorkspaceMembers')

export interface WorkspaceMembers {
  list(organizationId: string): Promise<WorkspaceMember[]>
}
