import { describe, expect, it } from 'vitest'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { DiscardLead } from '@/modules/leads/application/discard-lead'
import { GetBoard } from '@/modules/leads/application/get-board'
import { MoveLead } from '@/modules/leads/application/move-lead'
import { SaveStages } from '@/modules/leads/application/save-stages'
import { EMPTY_MILESTONES } from '@/modules/leads/domain/lead'
import { milestonesAfterMove } from '@/modules/leads/domain/lead-pipeline'
import { StageRepositoryPipelineStages } from '@/modules/leads/infrastructure/stage-repository.pipeline-stages'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import {
  FakeLeadDirectory,
  FixedCrmPeople,
  InMemoryLeadRepository,
  leadFields,
  RecordingLeadNotifier,
  RecordingLeadTimeline,
} from '@test/support/in-memory-leads'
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
  const stages = new StageRepositoryPipelineStages(stageRepository)
  const auditLog = new InMemoryAuditLog()
  const people = new FixedCrmPeople([{ userId: 'sam', name: 'Sam', email: null }])
  const timeline = new RecordingLeadTimeline()
  const createLead = new CreateLead({
    leads,
    stages,
    people,
    auditLog,
    timeline,
    directory: new FakeLeadDirectory(),
    notifier: new RecordingLeadNotifier(),
    unitOfWork: immediateUnitOfWork,
  })
  const stageList = await stageRepository.listByCrm(CRM)
  const stageId = (name: string) => stageList.find((stage) => stage.name === name)?.id ?? ''
  const lead = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

  return {
    lead,
    leads,
    stageRepository,
    stageId,
    timeline,
    moveLead: new MoveLead({ leads, stages, auditLog, timeline, unitOfWork: immediateUnitOfWork }),
    discardLead: new DiscardLead(leads, auditLog, timeline, immediateUnitOfWork),
    getBoard: new GetBoard(leads, stages),
    saveStages: new SaveStages({ stages: stageRepository, leads, auditLog, unitOfWork: immediateUnitOfWork }),
  }
}

describe('milestones', () => {
  it('marks first contact and qualification once, the first time a lead reaches them', () => {
    const qualified = milestonesAfterMove(EMPTY_MILESTONES, 'qualified', NOW)
    const later = milestonesAfterMove(qualified, 'contacted', new Date('2026-12-10T15:00:00Z'))

    expect(qualified).toMatchObject({ firstContactedAt: NOW, qualifiedAt: NOW, wonAt: null })
    expect(later.firstContactedAt).toEqual(NOW)
  })

  it('keeps the win date only while the lead stays won', () => {
    const won = milestonesAfterMove(EMPTY_MILESTONES, 'won', NOW)
    const reopened = milestonesAfterMove(won, 'in_progress', NOW)

    expect(won).toMatchObject({ firstContactedAt: NOW, qualifiedAt: NOW, wonAt: NOW })
    expect(reopened.wonAt).toBeNull()
  })

  it('does not count a lost lead as contacted', () => {
    expect(milestonesAfterMove(EMPTY_MILESTONES, 'lost', NOW)).toMatchObject({ firstContactedAt: null, lostAt: NOW })
  })
})

describe('MoveLead', () => {
  it('moves the lead, wins it and records the final value', async () => {
    const { lead, moveLead, stageId } = await setUp()

    const moved = await moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Ganado'), valueCents: 250_000 })

    expect(moved).toMatchObject({ stageId: stageId('Ganado'), status: 'won', valueCents: 250_000 })
    expect(moved.milestones.wonAt).toBeInstanceOf(Date)
  })

  it('writes the stage change in the history with the stage names', async () => {
    const { lead, moveLead, stageId, timeline } = await setUp()

    await moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Contactado') })

    expect(timeline.entries.at(-1)).toMatchObject({ event: 'stage_changed', data: { fromStage: 'Nuevo', toStage: 'Contactado' } })
  })

  it('refuses a stage of another CRM', async () => {
    const { lead, moveLead } = await setUp()

    await expect(moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: 'elsewhere' })).rejects.toMatchObject({
      details: { reason: 'unknown_stage' },
    })
  })

  it('refuses to move a discarded lead', async () => {
    const { lead, moveLead, discardLead, stageId } = await setUp()
    await discardLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: null })

    await expect(moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Contactado') })).rejects.toMatchObject({
      details: { reason: 'lead_discarded' },
    })
  })
})

describe('GetBoard', () => {
  it('groups open leads by stage and leaves discarded ones out', async () => {
    const { lead, getBoard, discardLead, stageId } = await setUp()
    await discardLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: null })

    const columns = await getBoard.execute(CRM, {})

    expect(columns).toHaveLength(5)
    expect(columns.find((column) => column.stageId === stageId('Nuevo'))?.total).toBe(0)
  })
})

describe('SaveStages', () => {
  it('renames, reorders and adds stages', async () => {
    const { saveStages, stageId } = await setUp()

    const saved = await saveStages.execute({
      crmId: CRM,
      actorId: 'sam',
      drafts: [
        { id: stageId('Nuevo'), name: 'Recibido', category: 'new' },
        { id: null, name: 'Cita', category: 'in_progress' },
        { id: stageId('Ganado'), name: 'Ganado', category: 'won' },
      ],
    })

    expect(saved.map((stage) => [stage.name, stage.order])).toEqual([
      ['Recibido', 1],
      ['Cita', 2],
      ['Ganado', 3],
    ])
    expect(saved[0]?.id).toBe(stageId('Nuevo'))
  })

  it('moves the leads of a removed stage to the first stage and reopens them', async () => {
    const { lead, moveLead, saveStages, leads, stageId } = await setUp()
    await moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Ganado') })

    await saveStages.execute({ crmId: CRM, actorId: 'sam', drafts: [{ id: stageId('Nuevo'), name: 'Nuevo', category: 'new' }] })

    expect(await leads.findById(CRM, lead.id)).toMatchObject({ stageId: stageId('Nuevo'), status: 'open' })
  })

  it('keeps the status of leads in line with a changed category', async () => {
    const { lead, moveLead, saveStages, leads, stageId } = await setUp()
    await moveLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', stageId: stageId('Calificado') })

    await saveStages.execute({
      crmId: CRM,
      actorId: 'sam',
      drafts: [
        { id: stageId('Nuevo'), name: 'Nuevo', category: 'new' },
        { id: stageId('Calificado'), name: 'Vendido', category: 'won' },
      ],
    })

    expect((await leads.findById(CRM, lead.id))?.status).toBe('won')
  })

  it('refuses ids that are not stages of the CRM', async () => {
    const { saveStages } = await setUp()

    await expect(
      saveStages.execute({ crmId: CRM, actorId: 'sam', drafts: [{ id: 'unknown', name: 'Nuevo', category: 'new' }] }),
    ).rejects.toMatchObject({ details: { reason: 'unknown_stage' } })
  })
})
