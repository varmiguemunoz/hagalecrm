import { describe, expect, it } from 'vitest'
import { CreateLead } from '@/modules/leads/application/create-lead'
import { DiscardLead, RestoreLead } from '@/modules/leads/application/discard-lead'
import { UpdateLead } from '@/modules/leads/application/update-lead'
import { normalizePhone, phoneKeyOf } from '@/modules/leads/domain/lead'
import { InMemoryAuditLog } from '@test/support/in-memory-audit-log'
import {
  FixedCrmPeople,
  FixedPipelineStages,
  InMemoryLeadRepository,
  leadFields,
  RecordingLeadTimeline,
  FakeLeadDirectory,
  RecordingLeadNotifier,
} from '@test/support/in-memory-leads'
import { immediateUnitOfWork } from '@test/support/unit-of-work'

const CRM = 'crm_1'

function setUp() {
  const leads = new InMemoryLeadRepository()
  const stages = new FixedPipelineStages([
    { id: 'stage_contacted', name: 'Contactado', category: 'contacted', order: 2 },
    { id: 'stage_new', name: 'Nuevo', category: 'new', order: 1 },
    { id: 'stage_won', name: 'Ganado', category: 'won', order: 3 },
  ])
  const people = new FixedCrmPeople([{ userId: 'sam', name: 'Sam', email: 'sam@example.com' }])
  const auditLog = new InMemoryAuditLog()
  const timeline = new RecordingLeadTimeline()
  const directory = new FakeLeadDirectory(['contact_1'])
  const notifier = new RecordingLeadNotifier()

  return {
    leads,
    timeline,
    notifier,
    createLead: new CreateLead({ leads, stages, people, auditLog, timeline, directory, notifier, unitOfWork: immediateUnitOfWork }),
    updateLead: new UpdateLead({ leads, people, auditLog, timeline, directory, notifier, unitOfWork: immediateUnitOfWork }),
    discardLead: new DiscardLead(leads, auditLog, timeline, immediateUnitOfWork),
    restoreLead: new RestoreLead(leads, stages, auditLog, timeline, immediateUnitOfWork),
  }
}

describe('phone normalization', () => {
  it('keeps the plus sign and the digits only', () => {
    expect(normalizePhone(' +57 (300) 123-4567 ')).toBe('+573001234567')
  })

  it('matches the same number written with and without country code', () => {
    expect(phoneKeyOf('+1 (713) 555-0101')).toBe(phoneKeyOf('713.555.0101'))
  })
})

describe('CreateLead', () => {
  it('puts the lead in the first stage with its contact data normalized', async () => {
    const { createLead } = setUp()

    const lead = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    expect(lead).toMatchObject({
      stageId: 'stage_new',
      status: 'open',
      email: 'valentina@example.com',
      phone: '+573001234567',
      origin: 'manual',
    })
  })

  it('refuses a lead whose phone already exists in the CRM', async () => {
    const { createLead } = setUp()
    const first = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    await expect(
      createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields({ email: null, phone: '300 123 4567' }) }),
    ).rejects.toMatchObject({
      code: 'CONFLICT',
      details: { reason: 'duplicate_lead', existingLeadId: first.id },
    })
  })

  it('allows the same phone in another CRM', async () => {
    const { createLead } = setUp()
    await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    await expect(createLead.execute({ crmId: 'crm_2', actorId: 'sam', origin: 'manual', fields: leadFields() })).resolves.toBeTruthy()
  })

  it('only assigns leads to users of the CRM', async () => {
    const { createLead } = setUp()

    await expect(
      createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields({ ownerId: 'stranger' }) }),
    ).rejects.toMatchObject({
      details: { reason: 'unknown_owner' },
    })
  })
})

describe('Changing a lead', () => {
  it('tells the CRM about new leads, except those imported from a file', async () => {
    const { createLead, notifier } = setUp()

    await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'webhook', fields: leadFields() })
    await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'csv', fields: leadFields({ phone: '+1 713 555 0101', email: null }) })

    expect(notifier.created.map((notice) => notice.leadName)).toEqual(['Valentina Rojas'])
  })

  it('assigns an owner of the CRM and leaves it in the history', async () => {
    const { createLead, updateLead, timeline, notifier } = setUp()
    const lead = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    const updated = await updateLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', changes: { ownerId: 'sam' } })

    expect(updated.ownerId).toBe('sam')
    expect(timeline.entries.map((entry) => entry.event)).toEqual(['lead_created', 'owner_changed'])
    expect(notifier.assigned).toMatchObject([{ ownerId: 'sam' }])
  })

  it('links only contacts of the CRM', async () => {
    const { createLead, updateLead } = setUp()
    const lead = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    await expect(
      updateLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', changes: { contactId: 'contact_1' } }),
    ).resolves.toMatchObject({
      contactId: 'contact_1',
    })
    await expect(
      updateLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', changes: { contactId: 'stranger' } }),
    ).rejects.toMatchObject({
      details: { reason: 'unknown_contact' },
    })
  })

  it('does not let an edit turn a lead into a duplicate', async () => {
    const { createLead, updateLead } = setUp()
    await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })
    const other = await createLead.execute({
      crmId: CRM,
      actorId: 'sam',
      origin: 'manual',
      fields: leadFields({ phone: '+1 713 555 0101', email: 'other@example.com' }),
    })

    await expect(
      updateLead.execute({ crmId: CRM, leadId: other.id, actorId: 'sam', changes: { email: 'valentina@example.com' } }),
    ).rejects.toMatchObject({
      details: { reason: 'duplicate_lead' },
    })
  })

  it('discards with a reason and restores the status of its stage', async () => {
    const { createLead, discardLead, restoreLead } = setUp()
    const lead = await createLead.execute({ crmId: CRM, actorId: 'sam', origin: 'manual', fields: leadFields() })

    const discarded = await discardLead.execute({ crmId: CRM, leadId: lead.id, actorId: 'sam', category: 'spam', reason: 'Bot' })
    const restored = await restoreLead.execute(CRM, lead.id, 'sam')

    expect(discarded).toMatchObject({ status: 'discarded', discard: { category: 'spam', reason: 'Bot' } })
    expect(restored).toMatchObject({ status: 'open', discard: null })
  })
})
