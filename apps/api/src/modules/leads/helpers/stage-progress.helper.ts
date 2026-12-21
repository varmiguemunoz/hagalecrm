import type { LeadMilestones, LeadStatus } from '@/modules/leads/types/lead.types'
import type { StageCategory } from '@/modules/pipelines'

const NO_MILESTONES: LeadMilestones = { firstContactedAt: null, qualifiedAt: null, wonAt: null, lostAt: null }

const CATEGORY_RANK: Record<StageCategory, number> = {
  new: 0,
  contacted: 1,
  qualified: 2,
  in_progress: 3,
  won: 4,
  lost: -1,
}

function statusForCategory(category: StageCategory): LeadStatus {
  if (category === 'won') return 'won'
  if (category === 'lost') return 'lost'
  return 'open'
}

function milestonesAfterMove(milestones: LeadMilestones, category: StageCategory, now: Date): LeadMilestones {
  const rank = CATEGORY_RANK[category]

  return {
    firstContactedAt: milestones.firstContactedAt ?? (rank >= CATEGORY_RANK.contacted ? now : null),
    qualifiedAt: milestones.qualifiedAt ?? (rank >= CATEGORY_RANK.qualified ? now : null),
    wonAt: category === 'won' ? (milestones.wonAt ?? now) : null,
    lostAt: category === 'lost' ? (milestones.lostAt ?? now) : null,
  }
}

export { milestonesAfterMove, NO_MILESTONES, statusForCategory }
