type WorkspaceKind = 'agency' | 'crm'

interface WorkspaceRef {
  kind: WorkspaceKind
  id: string
}

export type { WorkspaceKind, WorkspaceRef }
