import type { MemberSince } from '@/modules/workspaces/types/membership.types'

type MemberSource = 'direct' | 'agency'

interface WorkspaceMember extends MemberSince {
  source: MemberSource
}

export type { MemberSource, WorkspaceMember }
