import type { Activity, ActivityTimeline, TaskPage } from '@hagalecrm/shared'
import { SAMPLE_LEAD_ID } from '@/modules/dev-preview/lib/sample-crm-leads'

const CRM_ID = '665f1a2b3c4d5e6f7a8b9c11'

function sampleActivity(index: number, overrides: Partial<Activity>): Activity {
  return {
    id: `665f1a2b3c4d5e6f7a8b9a${String(index).padStart(2, '0')}`,
    crmId: CRM_ID,
    leadId: SAMPLE_LEAD_ID,
    leadName: 'Valentina Rojas',
    type: 'note',
    event: null,
    title: null,
    body: null,
    data: {},
    dueAt: null,
    assigneeId: null,
    assigneeName: null,
    completedAt: null,
    actorId: 'user_pedro',
    actorName: 'Pedro Ríos',
    createdAt: '2026-12-02T15:00:00.000Z',
    updatedAt: '2026-12-02T15:00:00.000Z',
    ...overrides,
  }
}

const followUpTask = sampleActivity(5, {
  type: 'task',
  title: 'Confirmar la cita del sábado',
  body: 'Llamar después de las 4 p. m.',
  dueAt: '2026-12-05T21:00:00.000Z',
  assigneeId: 'user_pedro',
  assigneeName: 'Pedro Ríos',
  actorId: 'user_marta',
  actorName: 'Marta Gómez',
  createdAt: '2026-12-04T14:00:00.000Z',
})

const overdueTask = sampleActivity(6, {
  type: 'task',
  title: 'Enviar presupuesto de ortodoncia',
  dueAt: '2026-12-03T15:00:00.000Z',
  assigneeId: 'user_pedro',
  assigneeName: 'Pedro Ríos',
  leadName: 'Andrés Cárdenas',
  leadId: '665f1a2b3c4d5e6f7a8b9e02',
  createdAt: '2026-12-02T18:00:00.000Z',
})

export const sampleTimeline: ActivityTimeline = {
  items: [
    followUpTask,
    sampleActivity(4, {
      type: 'call',
      body: 'Contestó. Quiere ortodoncia invisible y pregunta por financiación.',
      createdAt: '2026-12-03T16:30:00.000Z',
    }),
    sampleActivity(3, {
      type: 'event',
      event: 'stage_changed',
      data: { fromStage: 'Contactado', toStage: 'Cita agendada', category: 'qualified' },
      createdAt: '2026-12-03T16:35:00.000Z',
    }),
    sampleActivity(2, {
      type: 'event',
      event: 'owner_changed',
      data: { fromOwnerId: null, toOwnerId: 'user_pedro' },
      actorId: 'user_marta',
      actorName: 'Marta Gómez',
    }),
    sampleActivity(1, { type: 'event', event: 'lead_created', data: { origin: 'webhook' }, actorId: 'system', actorName: null }),
  ],
  nextCursor: null,
}

export const samplePendingTasks: TaskPage = { items: [overdueTask, followUpTask], page: 1, pageSize: 25, total: 2 }
