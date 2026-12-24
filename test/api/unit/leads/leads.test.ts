import { describe, expect, it } from 'vitest'
import type { NewActivity } from '@/modules/activities'
import { LEAD_EVENTS } from '@/modules/leads/events/lead.events'
import { normalizePhone, phoneKeyOf } from '@/modules/leads/helpers/contact.helper'
import { LeadHistory } from '@/modules/leads/services/lead-history.service'
import { LeadStatusService } from '@/modules/leads/services/lead-status.service'
import { LeadsService } from '@/modules/leads/services/leads.service'
import { InMemoryActivityRepository } from '@test/support/in-memory-activities'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import { FixedCrmPeople, InMemoryLeadRepository, leadFields } from '@test/support/in-memory-leads'
import { InMemoryOutbox } from '@test/support/in-memory-outbox'
import { InMemoryStageRepository } from '@test/support/in-memory-stages'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const CRM = 'crm_1'
const NOW = new Date('2026-12-04T15:00:00Z')

async function setUp() {
  const leadRepository = new InMemoryLeadRepository()
  const stages = new InMemoryStageRepository()
  const [, newStage, wonStage] = await stages.createMany([
    { crmId: CRM, name: 'Contactado', category: 'contacted', order: 2 },
    { crmId: CRM, name: 'Nuevo', category: 'new', order: 1 },
    { crmId: CRM, name: 'Ganado', category: 'won', order: 3 },
  ])
  const people = new FixedCrmPeople([{ userId: 'sam', name: 'Sam', email: 'sam@example.com', source: 'direct', hasPhone: false }])
  const auditLog = new InMemoryAuditLog()
  const timeline = new InMemoryActivityRepository()
  const outbox = new InMemoryOutbox()
  const history = new LeadHistory(auditLog, timeline, outbox)

  return {
    newStageId: newStage?.id,
    wonStageId: wonStage?.id,
    auditLog,
    timeline,
    noticesOf: (type: string) => outbox.events.filter((event) => event.type === type).map((event) => event.payload),
    leads: new LeadsService(leadRepository, stages, people, history, immediateUnitOfWork, () => NOW),
    leadStatus: new LeadStatusService(leadRepository, stages, history, timeline, immediateUnitOfWork),
  }
}

function taskOf(leadId: string, title: string): NewActivity {
  const task = { type: 'task' as const, event: null, title, body: null, data: {}, assigneeId: 'sam', completedAt: null }
  return { ...task, crmId: CRM, leadId, dueAt: new Date('2026-12-19T14:00:00.000Z'), actorId: 'sam' }
}

describe('phone normalization', () => {
  it('keeps the plus sign and the digits only', () => {
    expect(normalizePhone(' +57 (300) 123-4567 ')).toBe('+573001234567')
  })

  it('matches the same number written with and without country code', () => {
    expect(phoneKeyOf('+1 (713) 555-0101')).toBe(phoneKeyOf('713.555.0101'))
  })
})

describe('Creating a lead', () => {
  it('puts the lead in the first stage with its contact data normalized', async () => {
    const { leads, newStageId } = await setUp()

    const lead = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    expect(lead).toMatchObject({
      stageId: newStageId,
      status: 'open',
      email: 'valentina@example.com',
      phone: '+573001234567',
      origin: 'manual',
    })
  })

  it('puts the lead in the stage chosen for it, won from the start when that stage wins', async () => {
    const { leads, wonStageId } = await setUp()

    const lead = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', stageId: wonStageId, fields: leadFields() })

    expect(lead).toMatchObject({ stageId: wonStageId, status: 'won', milestones: { wonAt: NOW, lostAt: null } })
  })

  it('refuses a stage that is not of the CRM', async () => {
    const { leads } = await setUp()

    await expect(
      leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', stageId: 'stage_of_another_crm', fields: leadFields() }),
    ).rejects.toMatchObject({ details: { reason: 'unknown_stage' } })
  })

  it('refuses a lead whose phone already exists in the CRM', async () => {
    const { leads } = await setUp()
    const first = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    await expect(
      leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields({ email: null, phone: '300 123 4567' }) }),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { reason: 'duplicate_lead', existingLeadId: first.id },
    })
  })

  it('allows the same phone in another CRM', async () => {
    const { leads } = await setUp()
    await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    await expect(leads.create({ crmId: 'crm_2', actorId: 'sam', origin: 'manual', fields: leadFields() })).resolves.toBeTruthy()
  })

  it('only assigns leads to users of the CRM', async () => {
    const { leads } = await setUp()

    await expect(
      leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields({ ownerId: 'stranger' }) }),
    ).rejects.toMatchObject({
      details: { reason: 'unknown_owner' },
    })
  })
})

describe('Changing a lead', () => {
  it('tells the CRM about new leads, except those imported from a file', async () => {
    const { leads, noticesOf } = await setUp()

    await leads.create({ crmId: CRM, actorId: 'sam', origin: 'webhook', fields: leadFields() })
    await leads.create({ crmId: CRM, actorId: 'sam', origin: 'csv', fields: leadFields({ phone: '+1 713 555 0101', email: null }) })

    expect(noticesOf(LEAD_EVENTS.created).map((notice) => notice.leadName)).toEqual(['Valentina Rojas'])
  })

  it('assigns an owner of the CRM and leaves it in the history', async () => {
    const { leads, timeline, noticesOf } = await setUp()
    const lead = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    const updated = await leads.update({ crmId: CRM, leadId: lead.id, actorId: 'sam', changes: { ownerId: 'sam' } })

    expect(updated.ownerId).toBe('sam')
    expect(timeline.activities.map((entry) => entry.event)).toEqual(['lead_created', 'owner_changed'])
    expect(noticesOf(LEAD_EVENTS.ownerChanged)).toMatchObject([{ ownerId: 'sam' }])
  })

  it('does not let an edit turn a lead into a duplicate', async () => {
    const { leads } = await setUp()
    await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })
    const other = await leads.create({
      crmId: CRM,
      actorId: 'sam',
      origin: 'manual',
      fields: leadFields({ phone: '+1 713 555 0101', email: 'other@example.com' }),
    })

    await expect(
      leads.update({ crmId: CRM, leadId: other.id, actorId: 'sam', changes: { email: 'valentina@example.com' } }),
    ).rejects.toMatchObject({
      details: { reason: 'duplicate_lead' },
    })
  })

  it('discards with a reason and restores the status of its stage', async () => {
    const { leads, leadStatus } = await setUp()
    const lead = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    const discarded = await leadStatus.discard({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: 'Bot' })
    const restored = await leadStatus.restore({ crmId: CRM, leadId: lead.id, actorId: 'sam' })

    expect(discarded).toMatchObject({ status: 'discarded', discard: { category: 'spam', reason: 'Bot' } })
    expect(restored).toMatchObject({ status: 'open', discard: null })
  })

  it('deletes all the activity of the deleted lead only and announces it', async () => {
    const { leads, leadStatus, timeline, noticesOf } = await setUp()
    const doomed = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })
    const kept = await leads.create({
      crmId: CRM,
      actorId: 'sam',
      origin: 'manual',
      fields: leadFields({ phone: '+573009998877', email: 'kept@example.com' }),
    })
    await timeline.create(taskOf(doomed.id, 'Revisar contrato'))
    await timeline.create(taskOf(kept.id, 'Llamar'))
    const action = { crmId: CRM, leadId: doomed.id, actorId: 'sam' }

    await leadStatus.discard({ ...action, category: 'spam', reason: null })
    await leadStatus.delete(action)

    const { items: doomedActivity } = await timeline.timeline(CRM, [doomed.id], { limit: 50 })
    const { items: tasks } = await timeline.tasks(CRM, { status: 'pending', page: 1, pageSize: 15 })
    expect(doomedActivity).toEqual([])
    expect(tasks.map((item) => [item.leadId, item.title])).toEqual([[kept.id, 'Llamar']])
    expect(noticesOf(LEAD_EVENTS.deleted)).toEqual([{ crmId: CRM, leadId: doomed.id }])
  })

  it('only deletes discarded leads', async () => {
    const { leads, leadStatus, auditLog } = await setUp()
    const lead = await leads.create({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })
    const action = { crmId: CRM, leadId: lead.id, actorId: 'sam' }

    await expect(leadStatus.delete(action)).rejects.toMatchObject({ code: 'CONFLICT', details: { reason: 'lead_not_discarded' } })
    await leadStatus.discard({ ...action, category: 'spam', reason: null })
    await leadStatus.delete(action)

    await expect(leads.get(CRM, lead.id)).rejects.toMatchObject({ code: 'NOT_FOUND' })
    expect(auditLog.entries.map((entry) => entry.action)).toEqual(['lead.created', 'lead.discarded', 'lead.deleted'])
  })
})
