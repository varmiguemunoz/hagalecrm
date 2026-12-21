import type { QueryFilter } from 'mongoose'
import { escapeRegex } from '@/core/database/escape-regex'
import { isObjectId, toObjectId } from '@/core/database/object-id'
import type { LeadDocument } from '@/modules/leads/schemas/lead.schema'
import type { LeadStatus } from '@/modules/leads/types/lead.types'

const UNASSIGNED_OWNER = 'unassigned'

interface LeadCriteria {
  search?: string
  stageId?: string
  ownerId?: string | null
  status?: LeadStatus
  source?: string
  campaign?: string
}

interface LeadFilter extends LeadCriteria {
  page: number
  pageSize: number
}

type BoardFilter = { search?: string; ownerId?: string }

function leadFilter(crmId: string, { search, stageId, ownerId, status, source, campaign }: LeadCriteria) {
  const filter: QueryFilter<LeadDocument> = { crmId: toObjectId(crmId), deletedAt: null }
  if (search) filter.searchText = { $regex: escapeRegex(search.toLowerCase()) }
  if (stageId && isObjectId(stageId)) filter.stageId = toObjectId(stageId)
  if (ownerId) filter.ownerId = ownerId === UNASSIGNED_OWNER ? null : ownerId
  if (status) filter.status = status
  if (source) filter.source = source
  if (campaign) filter.campaign = campaign
  return filter
}

export { type BoardFilter, type LeadCriteria, leadFilter, type LeadFilter }
