export type WorkspaceKind = 'agency' | 'crm'

export interface WorkspaceRef {
  kind: WorkspaceKind
  id: string
}
