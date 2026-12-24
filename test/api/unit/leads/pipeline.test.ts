import { describe, expect, it } from 'vitest'
import { milestonesAfterMove, NO_MILESTONES } from '@/modules/leads/helpers/stage-progress.helper'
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
  const stageRepository = new InMemoryStageRepository()
  await stageRepository.createMany([
    { crmId: CRM, name: 'Nuevo', order: 1, category: 'new' },
    { crmId: CRM, name: 'Contactado', order: 2, category: 'contacted' },
    { crmId: CRM, name: 'Calificado', order: 3, category: 'qualified' },
    { crmId: CRM, name: 'Ganado', order: 4, category: 'won' },
    { crmId: CRM, name: 'Perdido', order: 5, category: 'lost' },
  ])
  const auditLog = new InMemoryAuditLog()
  const people = new FixedCrmPeople([{ userId: 'sam', name: 'Sam', email: null, source: 'direct', hasPhone: false }])
  const timeline = new InMemoryActivityRepository()
  const history = new LeadHistory(auditLog, timeline, new InMemoryOutbox())
  const leadsService = new LeadsService(leads, stageRepository, people, history, immediateUnitOfWork, () => NOW)
  const stageList = await stageRepository.listByCrm(CRM)
  const stageId = (name: string) => stageList.find((stage) => stage.name === name)?.id ?? ''
  const lead = await leadsService.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

  return {
    lead,
    leads,
    stageRepository,
    stageId,
    timeline,
    leadStatus: new LeadStatusService(leads, stageRepository, history, timeline, immediateUnitOfWork),
    pipeline: new PipelineService(stageRepository, leads, auditLog, immediateUnitOfWork),
  }
}

describe('milestones', () => {
  it('marks first contact and qualification once, the first time a lead reaches them', () => {
    const qualified = milestonesAfterMove(NO_MILESTONES, 'qualified', NOW)
    const later = milestonesAfterMove(qualified, 'contacted', new Date('2026-12-10T15:00:00Z'))

    expect(qualified).toMatchObject({ firstContactedAt: NOW, qualifiedAt: NOW, wonAt: null })
    expect(later.firstContactedAt).toEqual(NOW)
  })

  it('keeps the win date only while the lead stays won', () => {
    const won = milestonesAfterMove(NO_MILESTONES, 'won', NOW)
    const reopened = milestonesAfterMove(won, 'in_progress', NOW)

    expect(won).toMatchObject({ firstContactedAt: NOW, qualifiedAt: NOW, wonAt: NOW })
    expect(reopened.wonAt).toBeNull()
  })

  it('does not count a lost lead as contacted', () => {
    expect(milestonesAfterMove(NO_MILESTONES, 'lost', NOW)).toMatchObject({ firstContactedAt: null, lostAt: NOW })
  })
})

describe('Moving a lead', () => {
  it('moves the lead, wins it and records the final value', async () => {
    const { lead, leadStatus, stageId } = await setUp()

    const moved = await leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Ganado'), valueCents: 250_000 })

    expect(moved).toMatchObject({ stageId: stageId('Ganado'), status: 'won', valueCents: 250_000 })
    expect(moved.milestones.wonAt).toBeInstanceOf(Date)
  })

  it('writes the stage change in the history with the stage names', async () => {
    const { lead, leadStatus, stageId, timeline } = await setUp()

    await leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Contactado') })

    expect(timeline.activities.at(-1)).toMatchObject({ event: 'stage_changed', data: { fromStage: 'Nuevo', toStage: 'Contactado' } })
  })

  it('refuses a stage of another CRM', async () => {
    const { lead, leadStatus } = await setUp()

    await expect(leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: 'elsewhere' })).rejects.toMatchObject({
      details: { reason: 'unknown_stage' },
    })
  })

  it('refuses to move a discarded lead', async () => {
    const { lead, leadStatus, stageId } = await setUp()
    await leadStatus.discard({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: null })

    await expect(leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Contactado') })).rejects.toMatchObject({
      details: { reason: 'lead_discarded' },
    })
  })
})

describe('Board', () => {
  it('groups open leads by stage and leaves discarded ones out', async () => {
    const { lead, pipeline, leadStatus, stageId } = await setUp()
    await leadStatus.discard({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: null })

    const columns = await pipeline.board(CRM, {})

    expect(columns).toHaveLength(5)
    expect(columns.find((column) => column.stageId === stageId('Nuevo'))?.total).toBe(0)
  })
})

describe('Saving the stages', () => {
  it('renames, reorders and adds stages', async () => {
    const { pipeline, stageId } = await setUp()

    const saved = await pipeline.saveStages(CRM, 'sam', [
      { id: stageId('Nuevo'), name: 'Recibido', category: 'new' },
      { id: null, name: 'Cita', category: 'in_progress' },
      { id: stageId('Ganado'), name: 'Ganado', category: 'won' },
    ])

    expect(saved.map((stage) => [stage.name, stage.order])).toEqual([
      ['Recibido', 1],
      ['Cita', 2],
      ['Ganado', 3],
    ])
    expect(saved[0]?.id).toBe(stageId('Nuevo'))
  })

  it('moves the leads of a removed stage to the first stage and reopens them', async () => {
    const { lead, leadStatus, pipeline, leads, stageId } = await setUp()
    await leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Ganado') })

    await pipeline.saveStages(CRM, 'sam', [{ id: stageId('Nuevo'), name: 'Nuevo', category: 'new' }])

    expect(await leads.findById(CRM, lead.id)).toMatchObject({ stageId: stageId('Nuevo'), status: 'open' })
  })

  it('keeps the status of leads in line with a changed category', async () => {
    const { lead, leadStatus, pipeline, leads, stageId } = await setUp()
    await leadStatus.move({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Calificado') })

    await pipeline.saveStages(CRM, 'sam', [
      { id: stageId('Nuevo'), name: 'Nuevo', category: 'new' },
      { id: stageId('Calificado'), name: 'Vendido', category: 'won' },
    ])

    expect((await leads.findById(CRM, lead.id))?.status).toBe('won')
  })

  it('refuses ids that are not stages of the CRM', async () => {
    const { pipeline } = await setUp()

    await expect(pipeline.saveStages(CRM, 'sam', [{ id: 'unknown', name: 'Nuevo', category: 'new' }])).rejects.toMatchObject({
      details: { reason: 'unknown_stage' },
    })
  })
})
