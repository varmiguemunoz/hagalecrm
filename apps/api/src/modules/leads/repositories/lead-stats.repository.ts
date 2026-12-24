import { Injectable } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import type { Model, PipelineStage, QueryFilter } from 'mongoose'
import { toObjectId } from '@/core/database/object-id'
import { LEAD_MODEL, type LeadDocument } from '@/modules/leads/schemas/lead.schema'
import type {
  CountByKey,
  CountField,
  Granularity,
  MoneyTotal,
  Period,
  PeriodSummary,
  PeriodTotals,
  SeriesPoint,
} from '@/modules/leads/types/lead-stats.types'

const NOT_DELIVERED: QueryFilter<LeadDocument> = { status: 'discarded', 'discard.category': { $in: ['invalid', 'duplicate'] as const } }
const MINUTE_MS = 60_000
const MAX_FIRST_CONTACTS = 20_000
const MAX_KEYS = 8

@Injectable()
class LeadStatsRepository {
  constructor(@InjectModel(LEAD_MODEL) private readonly model: Model<LeadDocument>) {}

  async summary(crmId: string, from: Date, to: Date): Promise<PeriodSummary> {
    const { received, delivered, contacted, qualified, won, pending } = await this.totals(crmId, { from, to }, to)
    return { received, delivered, contacted, qualified, won, pending }
  }

  async totals(crmId: string, { from, to }: Period, unattendedBefore: Date): Promise<PeriodTotals> {
    const period = { $gte: from, $lt: to }
    const count = (filter: QueryFilter<LeadDocument>) => this.model.countDocuments({ ...this.base(crmId), ...filter })
    const discardedAs = (category: string) => count({ createdAt: period, status: 'discarded', 'discard.category': category as 'invalid' })

    const [received, delivered, invalid, duplicates, contacted, qualified, won, lost, pending, unattended] = await Promise.all([
      count({ createdAt: period }),
      count({ createdAt: period, $nor: [NOT_DELIVERED] }),
      discardedAs('invalid'),
      discardedAs('duplicate'),
      count({ 'milestones.firstContactedAt': period }),
      count({ 'milestones.qualifiedAt': period }),
      count({ status: 'won', 'milestones.wonAt': period }),
      count({ status: 'lost', 'milestones.lostAt': period }),
      count({ status: 'open', 'milestones.firstContactedAt': null }),
      count({ status: 'open', 'milestones.firstContactedAt': null, createdAt: { $lt: unattendedBefore } }),
    ])
    return { received, delivered, invalid, duplicates, contacted, qualified, won, lost, pending, unattended }
  }

  async firstContactMinutes(crmId: string, { from, to }: Period) {
    const rows = await this.model.aggregate<{ minutes: number }>([
      { $match: { ...this.base(crmId), createdAt: { $gte: from, $lt: to }, 'milestones.firstContactedAt': { $ne: null } } },
      { $limit: MAX_FIRST_CONTACTS },
      { $project: { _id: 0, minutes: { $divide: [{ $subtract: ['$milestones.firstContactedAt', '$createdAt'] }, MINUTE_MS] } } },
    ])
    return rows.map((row) => Math.max(0, row.minutes))
  }

  async series(crmId: string, { from, to }: Period, granularity: Granularity, timeZone: string): Promise<SeriesPoint[]> {
    const bucket = { $dateTrunc: { date: '$createdAt', unit: granularity, timezone: timeZone, startOfWeek: 'monday' } }
    const isDelivered = { $not: [{ $and: [{ $eq: ['$status', 'discarded'] }, { $in: ['$discard.category', ['invalid', 'duplicate']] }] }] }
    const pipeline: PipelineStage[] = [
      { $match: { ...this.base(crmId), createdAt: { $gte: from, $lt: to } } },
      {
        $group: {
          _id: bucket,
          received: { $sum: 1 },
          delivered: { $sum: { $cond: [isDelivered, 1, 0] } },
          won: { $sum: { $cond: [{ $eq: ['$status', 'won'] }, 1, 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]
    const rows = await this.model.aggregate<{ _id: Date; received: number; delivered: number; won: number }>(pipeline)
    return rows.map(({ _id, received, delivered, won }) => ({ bucket: _id, received, delivered, won }))
  }

  async countBy(crmId: string, { from, to }: Period, field: CountField) {
    const match: Record<string, unknown> = { ...this.base(crmId), createdAt: { $gte: from, $lt: to } }
    if (field === 'discard.category') match.status = 'discarded'
    return this.groupCount(match, `$${field}`)
  }

  async openByStage(crmId: string) {
    return this.groupCount({ ...this.base(crmId), status: 'open' }, '$stageId', Number.MAX_SAFE_INTEGER)
  }

  async wonValue(crmId: string, { from, to }: Period) {
    return this.moneyBy({ ...this.base(crmId), status: 'won', 'milestones.wonAt': { $gte: from, $lt: to } })
  }

  async openValue(crmId: string) {
    return this.moneyBy({ ...this.base(crmId), status: 'open' })
  }

  async wonByOwner(crmId: string, { from, to }: Period) {
    return this.groupCount({ ...this.base(crmId), status: 'won', 'milestones.wonAt': { $gte: from, $lt: to } }, '$ownerId')
  }

  async lastLeadAt(crmId: string) {
    const latest = await this.model.findOne(this.base(crmId), { createdAt: 1 }).sort({ createdAt: -1 }).lean()
    return latest?.createdAt ?? null
  }

  private base(crmId: string) {
    return { crmId: toObjectId(crmId), deletedAt: null }
  }

  private async moneyBy(match: Record<string, unknown>): Promise<MoneyTotal[]> {
    const rows = await this.model.aggregate<{ _id: string; amountCents: number; count: number }>([
      { $match: { ...match, valueCents: { $ne: null } } },
      { $group: { _id: '$currency', amountCents: { $sum: '$valueCents' }, count: { $sum: 1 } } },
      { $sort: { amountCents: -1, _id: 1 } },
    ])
    return rows.map(({ _id, amountCents, count }) => ({ currency: _id, amountCents, count }))
  }

  private async groupCount(match: Record<string, unknown>, field: string, limit = MAX_KEYS): Promise<CountByKey[]> {
    const rows = await this.model.aggregate<{ _id: unknown; count: number }>([
      { $match: match },
      { $group: { _id: field, count: { $sum: 1 } } },
      { $match: { _id: { $ne: null } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: limit },
    ])
    return rows.map((row) => ({ key: String(row._id), count: row.count }))
  }
}

export { LeadStatsRepository }
