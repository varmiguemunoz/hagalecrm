import { describe, expect, it } from 'vitest'
import { LEAD_EVENTS } from '@/modules/leads/events/lead.events'
import { LeadHistory } from '@/modules/leads/services/lead-history.service'
import { LeadStatusService } from '@/modules/leads/services/lead-status.service'
import { LeadsService } from '@/modules/leads/services/leads.service'
import { PipelineService } from '@/modules/leads/services/pipeline.service'
import { InMemoryActivityRepository } from '@test/support/in-memory-activities'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { FixedCrmPeople, InMemoryLeadRepository, leadFields } from '@test/support/in-memory-leads'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'
import { InMemoryStageRepository } from '@test/support/in-memory-stages'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const CRM = 'crm_1'
const NOW = new Date('2026-12-04T15:00:00Z')

async function setUp() {
  const leads = new InMemoryLeadRepository()
  const stages = new InMemoryStageRepository()
  await stages.createMany([
    { crmId: CRM, name: 'Nuevo', order: 1, category: 'new' },
    { crmId: CRM, name: 'Negociación', order: 2, category: 'in_progress' },
    { crmId: CRM, name: 'Ganado', order: 3, category: 'won' },
    { crmId: CRM, name: 'Entregado', order: 4, category: 'won' },
  ])
  const timeline = new InMemoryActivityRepository()
  const auditLog = new InMemoryAuditLog()
  const outbox = new InMemoryOutbox()
  const history = new LeadHistory(auditLog, timeline, outbox)
  const people = new FixedCrmPeople([])
  const list = await stages.listByCrm(CRM)
  const stageId = (name: string) => list.find((stage) => stage.name === name)?.id ?? ''
  const leadsService = new LeadsService(leads, stages, people, history, immediateUnitOfWork, () => NOW)
  const status = new LeadStatusService(leads, stages, history, timeline, immediateUnitOfWork)

  return {
    stageId,
    list,
    leads,
    create: (stageName?: string) =>
      leadsService.create({
        crmId: CRM,
        actorId: 'sam',
        origin: 'manual',
        stageId: stageName ? stageId(stageName) : undefined,
        fields: leadFields(),
      }),
    move: (leadId: string, stageName: string) => status.move({ crmId: CRM, leadId, actorId: 'sam', stageId: stageId(stageName) }),
    pipeline: new PipelineService(stages, leads, auditLog, immediateUnitOfWork),
    wins: () => outbox.events.filter((event) => event.type === LEAD_EVENTS.won).map((event) => event.payload),
  }
}

describe('lead.won', () => {
  it('is published when a lead moves into a won stage', async () => {
    const { create, move, wins } = await setUp()
    const lead = await create()

    const moved = await move(lead.id, 'Ganado')

    expect(wins()).toEqual([{ crmId: CRM, leadId: lead.id, wonAt: moved.milestones.wonAt?.toISOString() }])
  })

  it('is published when a lead is created already won', async () => {
    const { create, wins } = await setUp()

    const lead = await create('Ganado')

    expect(wins()).toEqual([{ crmId: CRM, leadId: lead.id, wonAt: NOW.toISOString() }])
  })

  it('is not published by other moves, nor between two won stages', async () => {
    const { create, move, wins } = await setUp()
    const lead = await create()

    await move(lead.id, 'Negociación')
    expect(wins()).toEqual([])
    await move(lead.id, 'Ganado')
    await move(lead.id, 'Entregado')

    expect(wins()).toHaveLength(1)
  })

  it('is not published again when a reopened lead moves between open stages', async () => {
    const { create, move, wins } = await setUp()
    const lead = await create()

    await move(lead.id, 'Ganado')
    await move(lead.id, 'Nuevo')
    await move(lead.id, 'Negociación')

    expect(wins()).toHaveLength(1)
  })

  it('is not published when a stage change turns its leads into won', async () => {
    const { create, list, pipeline, wins, leads } = await setUp()
    const lead = await create('Negociación')
    const drafts = list.map(({ id, name, category }) => ({ id, name, category: name === 'Negociación' ? ('won' as const) : category }))

    await pipeline.saveStages(CRM, 'sam', drafts)

    expect((await leads.findById(CRM, lead.id))?.status).toBe('won')
    expect(wins()).toEqual([])
  })
})
