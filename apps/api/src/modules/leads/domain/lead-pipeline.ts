import type { StageCategory } from '@/modules/pipelines'
import type { LeadMilestones, LeadStatus } from '@/modules/leads/domain/lead'

const CATEGORY_RANK: Record<StageCategory, number> = {
  new: 0,
  contacted: 1,
  qualified: 2,
  in_progress: 3,
  won: 4,
  lost: -1,
}

const CONTACTED_RANK = CATEGORY_RANK.contacted
const QUALIFIED_RANK = CATEGORY_RANK.qualified

export function statusForCategory(category: StageCategory): LeadStatus {
  if (category === 'won') return 'won'
  if (category === 'lost') return 'lost'
  return 'open'
}

export function milestonesAfterMove(milestones: LeadMilestones, category: StageCategory, now: Date): LeadMilestones {
  const rank = CATEGORY_RANK[category]

  return {
    firstContactedAt: milestones.firstContactedAt ?? (rank >= CONTACTED_RANK ? now : null),
    qualifiedAt: milestones.qualifiedAt ?? (rank >= QUALIFIED_RANK ? now : null),
    wonAt: category === 'won' ? (milestones.wonAt ?? now) : null,
    lostAt: category === 'lost' ? (milestones.lostAt ?? now) : null,
  }
}
