import type { BoardColumn, CrmPerson, Lead, LeadPage, Stage } from '@hagalecrm/shared'

export const SAMPLE_LEAD_ID = '665f1a2b3c4d5e6f7a8b9e01'

export const sampleStages: Stage[] = [
  { id: '665f1a2b3c4d5e6f7a8b9f01', name: 'Nuevo', order: 1, category: 'new' },
  { id: '665f1a2b3c4d5e6f7a8b9f02', name: 'Contactado', order: 2, category: 'contacted' },
  { id: '665f1a2b3c4d5e6f7a8b9f03', name: 'Cita agendada', order: 3, category: 'qualified' },
  { id: '665f1a2b3c4d5e6f7a8b9f04', name: 'Ganado', order: 4, category: 'won' },
]

export const samplePeople: CrmPerson[] = [
  { userId: 'user_marta', name: 'Marta Gómez', email: 'marta@sonrisa.example' },
  { userId: 'user_pedro', name: 'Pedro Ríos', email: 'pedro@sonrisa.example' },
]

const noMilestones = { firstContactedAt: null, qualifiedAt: null, wonAt: null, lostAt: null }

function sampleLead(index: number, overrides: Partial<Lead>): Lead {
  return {
    id: `665f1a2b3c4d5e6f7a8b9e${String(index).padStart(2, '0')}`,
    crmId: '665f1a2b3c4d5e6f7a8b9c11',
    name: 'Lead',
    company: null,
    phone: null,
    email: null,
    city: 'Medellín',
    source: 'Facebook Ads',
    campaign: 'Ortodoncia diciembre',
    origin: 'webhook',
    valueCents: null,
    currency: 'USD',
    ownerId: null,
    contactId: null,
    companyId: null,
    stageId: sampleStages[0]?.id ?? null,
    status: 'open',
    attributes: {},
    milestones: noMilestones,
    discard: null,
    createdAt: `2026-12-0${(index % 4) + 1}T15:00:00.000Z`,
    updatedAt: '2026-12-04T15:00:00.000Z',
    ...overrides,
  }
}

export const sampleLead1 = sampleLead(1, {
  name: 'Valentina Rojas',
  phone: '+573001234567',
  email: 'valentina.rojas@example.com',
  valueCents: 180_000,
  ownerId: 'user_pedro',
  stageId: sampleStages[2]?.id ?? null,
  attributes: { Tratamiento: 'Ortodoncia invisible', Presupuesto: 'Entre 1.500 y 2.000 USD', 'Horario preferido': 'Tardes' },
})

const sampleLeads: Lead[] = [
  sampleLead1,
  sampleLead(2, { name: 'Andrés Cárdenas', phone: '+573104567890', ownerId: 'user_marta', stageId: sampleStages[1]?.id ?? null }),
  sampleLead(3, { name: 'Lucía Fernández', email: 'lucia.f@example.com', company: 'Colegio Los Andes', source: 'Google Ads' }),
  sampleLead(4, { name: 'Jorge Patiño', phone: '+573207778899', email: 'jorge.patino@example.com', origin: 'manual', source: 'Referido' }),
  sampleLead(5, {
    name: 'Camila Suárez',
    phone: '+573015550101',
    status: 'discarded',
    discard: { category: 'unreachable', reason: 'Tres llamadas sin respuesta', discardedAt: '2026-12-03T15:00:00.000Z' },
  }),
]

export const sampleLeadPage: LeadPage = { items: sampleLeads.slice(0, 15), page: 1, pageSize: 15, total: sampleLeads.length }

const openLeads = sampleLeads.filter((lead) => lead.status !== 'discarded')

export const sampleBoard: BoardColumn[] = sampleStages.map((stage) => {
  const leads = openLeads.filter((lead) => lead.stageId === stage.id)
  return { stageId: stage.id, total: leads.length, leads }
})
