import { describe, expect, it } from 'vitest'
import { mergeCounts, mergeSeries, sumTotals } from '@/modules/dashboards/helpers/merge-metrics.helper'
import { alertsFor } from '@/modules/dashboards/helpers/alerts.helper'
import { firstContactStats } from '@/modules/dashboards/helpers/first-contact.helper'
import { guaranteeStatus } from '@/modules/dashboards/helpers/guarantee.helper'
import { granularityFor } from '@/modules/dashboards/helpers/period.helper'
import { bucketsOf, fillSeries, zonedMidnight } from '@/modules/dashboards/helpers/series-buckets.helper'

const day = (date: string) => new Date(`${date}T05:00:00.000Z`)

describe('dashboard metrics', () => {
  it('chooses days, weeks or months by the length of the period', () => {
    expect(granularityFor(day('2026-11-04'), day('2026-12-04'))).toBe('day')
    expect(granularityFor(day('2026-09-04'), day('2026-12-04'))).toBe('week')
    expect(granularityFor(day('2026-01-01'), day('2026-12-04'))).toBe('month')
  })

  it('projects the month and flags a CRM below the guarantee pace', () => {
    const halfMonth = new Date('2026-11-16T00:00:00.000Z')

    expect(guaranteeStatus(30, 15, halfMonth)).toMatchObject({ expectedSoFar: 15, projectedThisMonth: 30, isBelowPace: false })
    expect(guaranteeStatus(30, 9, halfMonth)).toMatchObject({ isBelowPace: true, projectedThisMonth: 18 })
  })

  it('measures the time to first contact', () => {
    expect(firstContactStats([3, 30, 2000, 4])).toEqual({ medianMinutes: 17, within5Minutes: 2, within24Hours: 3, contacted: 4 })
    expect(firstContactStats([])).toEqual({ medianMinutes: null, within5Minutes: 0, within24Hours: 0, contacted: 0 })
  })

  it('adds up several CRMs', () => {
    const totals = {
      received: 2,
      delivered: 1,
      invalid: 1,
      duplicates: 0,
      contacted: 1,
      qualified: 0,
      won: 0,
      lost: 0,
      pending: 1,
      unattended: 0,
    }
    const bucket = day('2026-12-01')

    expect(sumTotals([totals, totals])).toMatchObject({ received: 4, invalid: 2 })
    expect(
      mergeCounts(
        [
          [{ key: 'Facebook', count: 2 }],
          [
            { key: 'Facebook', count: 1 },
            { key: 'Google', count: 5 },
          ],
        ],
        8,
      ),
    ).toEqual([
      { key: 'Google', count: 5 },
      { key: 'Facebook', count: 3 },
    ])
    expect(mergeSeries([[{ bucket, received: 1, delivered: 1, won: 0 }], [{ bucket, received: 2, delivered: 1, won: 1 }]])).toEqual([
      { bucket, received: 3, delivered: 2, won: 1 },
    ])
  })

  it('raises the alerts of an active CRM only', () => {
    const now = new Date('2026-11-16T00:00:00.000Z')
    const facts = {
      crmId: 'crm_1',
      crmName: 'Clínica',
      isActive: true,
      guarantee: guaranteeStatus(30, 5, now),
      lastLeadAt: new Date('2026-11-13T00:00:00.000Z'),
      unattended: 6,
      intakeErrors: 5,
    }

    expect(alertsFor(facts, now).map((alert) => alert.kind)).toEqual([
      'below_guarantee_pace',
      'no_leads_48h',
      'unattended_leads',
      'intake_errors',
    ])
    expect(alertsFor({ ...facts, isActive: false }, now)).toEqual([])
    expect(alertsFor({ ...facts, guarantee: null, lastLeadAt: now, unattended: 0, intakeErrors: 0 }, now)).toEqual([])
  })
})

describe('series buckets', () => {
  it('finds local midnight, also across daylight saving changes', () => {
    expect(zonedMidnight({ year: 2026, month: 12, day: 4 }, 'America/Bogota').toISOString()).toBe('2026-12-04T05:00:00.000Z')
    expect(zonedMidnight({ year: 2026, month: 3, day: 8 }, 'America/New_York').toISOString()).toBe('2026-03-08T05:00:00.000Z')
    expect(zonedMidnight({ year: 2026, month: 3, day: 9 }, 'America/New_York').toISOString()).toBe('2026-03-09T04:00:00.000Z')
  })

  it('lists every bucket of the period, with weeks starting on Monday', () => {
    const period = { from: new Date('2026-11-04T05:00:00.000Z'), to: new Date('2026-12-04T05:00:00.000Z') }

    expect(bucketsOf(period, 'day', 'America/Bogota')).toHaveLength(30)
    expect(bucketsOf(period, 'week', 'America/Bogota')[0]?.toISOString()).toBe('2026-11-02T05:00:00.000Z')
    expect(bucketsOf(period, 'month', 'America/Bogota').map((bucket) => bucket.toISOString())).toEqual([
      '2026-11-01T05:00:00.000Z',
      '2026-12-01T05:00:00.000Z',
    ])
  })

  it('fills the empty buckets with zeros', () => {
    const period = { from: new Date('2026-12-01T05:00:00.000Z'), to: new Date('2026-12-04T05:00:00.000Z') }
    const bucket = new Date('2026-12-02T05:00:00.000Z')

    expect(
      fillSeries([{ bucket, received: 4, delivered: 3, won: 1 }], period, 'day', 'America/Bogota').map((point) => point.received),
    ).toEqual([0, 4, 0])
  })
})
