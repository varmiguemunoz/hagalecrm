import { describe, expect, it } from 'vitest'
import { needsSection, visibleBlocks } from '@/modules/dashboards/helpers/dashboard-blocks.helper'
import { salesSummaryOf, winRateOf } from '@/modules/dashboards/helpers/sales-summary.helper'
import { DashboardLayoutService } from '@/modules/dashboards/services/dashboard-layout.service'
import type { PeriodTotals } from '@/modules/leads'
import type { Organization } from '@/modules/workspaces'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { InMemoryDashboardLayoutRepository } from '@test/support/in-memory-dashboard-layouts'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const now = new Date('2026-12-24T15:00:00Z')

function crmOf(crmType: Organization['crmType']): Organization {
  return { id: 'crm_1', type: 'crm', name: 'Academia Norte', status: 'active', parentAgencyId: null, crmType, createdAt: now }
}

function setUp() {
  const layouts = new InMemoryDashboardLayoutRepository()
  const auditLog = new InMemoryAuditLog()
  return { layouts, auditLog, service: new DashboardLayoutService(layouts, auditLog, immediateUnitOfWork, () => now) }
}

function totalsWith(won: number, lost: number): PeriodTotals {
  return { received: 0, delivered: 0, invalid: 0, duplicates: 0, contacted: 0, qualified: 0, won, lost, pending: 0, unattended: 0 }
}

describe('DashboardLayoutService', () => {
  it('starts every CRM with the template of its type', async () => {
    const { service } = setUp()

    const layout = await service.get(crmOf('courses'))

    expect(layout.isCustom).toBe(false)
    expect(layout.blocks.map((block) => block.kind)).toContain('revenue_won')
  })

  it('gives CRMs without a type the lead generation dashboard they always had', async () => {
    const { service } = setUp()

    const layout = await service.get(crmOf(null))

    expect(layout.blocks.map((block) => block.kind)).toEqual(expect.arrayContaining(['leads_delivered', 'guarantee', 'discard_reasons']))
  })

  it('saves the blocks an admin chose and records who did it', async () => {
    const { service, layouts, auditLog } = setUp()
    const blocks = [
      { id: 'won', kind: 'leads_won' as const, x: 0, y: 0, w: 8, h: 4 },
      { id: 'tasks', kind: 'overdue_tasks' as const, x: 8, y: 0, w: 4, h: 3 },
    ]

    await service.save({ actorId: 'marta', role: 'admin', crm: crmOf('services'), blocks })

    expect(await service.get(crmOf('services'))).toEqual({ blocks, isCustom: true })
    expect(layouts.saved.get('crm_1')).toMatchObject({ updatedBy: 'marta', updatedAt: now })
    expect(auditLog.entries.at(-1)).toMatchObject({ action: 'dashboard.layout_saved', changes: { blocks: ['leads_won', 'overdue_tasks'] } })
  })

  it('places the blocks of a dashboard saved before blocks had a position', async () => {
    const { service, layouts } = setUp()
    layouts.saved.set('crm_1', {
      crmId: 'crm_1',
      blocks: [
        { id: 'won', kind: 'leads_won' },
        { id: 'series', kind: 'leads_series' },
      ],
      updatedBy: 'marta',
      updatedAt: now,
    })

    const layout = await service.get(crmOf('services'))

    expect(layout.blocks).toEqual([
      { id: 'won', kind: 'leads_won', x: 0, y: 0, w: 4, h: 3 },
      { id: 'series', kind: 'leads_series', x: 0, y: 3, w: 12, h: 6 },
    ])
  })

  it('refuses a block the person may not see', async () => {
    const { service } = setUp()

    await expect(
      service.save({
        actorId: 'pedro',
        role: 'seller',
        crm: crmOf('services'),
        blocks: [{ id: 'g', kind: 'guarantee', x: 0, y: 0, w: 6, h: 6 }],
      }),
    ).rejects.toMatchObject({ code: 'FORBIDDEN', details: { reason: 'not_allowed' } })
  })

  it('goes back to the template of the type', async () => {
    const { service } = setUp()
    await service.save({
      actorId: 'marta',
      role: 'admin',
      crm: crmOf('generic'),
      blocks: [{ id: 'won', kind: 'leads_won', x: 0, y: 0, w: 4, h: 3 }],
    })

    const layout = await service.reset({ actorId: 'marta', crm: crmOf('generic') })

    expect(layout.isCustom).toBe(false)
    expect(await service.get(crmOf('generic'))).toEqual(layout)
  })
})

describe('dashboard blocks', () => {
  it('hides the guarantee from sellers', () => {
    const blocks = [
      { id: 'g', kind: 'guarantee' as const },
      { id: 'w', kind: 'leads_won' as const },
    ]

    expect(visibleBlocks('seller', blocks).map((block) => block.kind)).toEqual(['leads_won'])
    expect(visibleBlocks('admin', blocks)).toHaveLength(2)
  })

  it('asks for sales and activity data only when a block needs them', () => {
    expect(needsSection([{ id: 'w', kind: 'leads_won' }], 'sales')).toBe(false)
    expect(needsSection([{ id: 'r', kind: 'revenue_won' }], 'sales')).toBe(true)
    expect(needsSection([{ id: 't', kind: 'overdue_tasks' }], 'activity')).toBe(true)
  })
})

describe('sales summary', () => {
  it('works out the win rate from the leads closed in the period', () => {
    expect(winRateOf(totalsWith(3, 1))).toBe(75)
    expect(winRateOf(totalsWith(0, 0))).toBeNull()
  })

  it('adds up money per currency, the average ticket and the names of the sellers', () => {
    const summary = salesSummaryOf({
      totals: totalsWith(4, 0),
      wonValue: [{ currency: 'COP', amountCents: 900_000, count: 3 }],
      openValue: [{ currency: 'USD', amountCents: 50_000, count: 2 }],
      wonByOwner: [
        { key: 'marta', count: 3 },
        { key: 'gone', count: 1 },
      ],
      ownerNames: new Map([['marta', 'Marta Ruiz']]),
    })

    expect(summary).toEqual({
      wonValue: [{ currency: 'COP', amountCents: 900_000 }],
      pipelineValue: [{ currency: 'USD', amountCents: 50_000 }],
      averageTicket: [{ currency: 'COP', amountCents: 300_000 }],
      winRate: 100,
      wonByOwner: [
        { ownerId: 'marta', name: 'Marta Ruiz', count: 3 },
        { ownerId: 'gone', name: null, count: 1 },
      ],
    })
  })
})
