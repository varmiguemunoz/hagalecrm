import type { NotificationPage } from '@hagalecrm/shared'

const crmId = '665f1a2b3c4d5e6f7a8b9c11'
const link = `/dev/preview/crm/leads/665f1a2b3c4d5e6f7a8b9e01`

export const sampleNotifications: NotificationPage = {
  items: [
    {
      id: '665f1a2b3c4d5e6f7a8b9d51',
      crmId,
      type: 'new_lead',
      params: { leadName: 'Carlos Méndez', crmName: 'Clínica Dental Sonrisa' },
      link,
      readAt: null,
      createdAt: '2026-12-04T19:12:00.000Z',
    },
    {
      id: '665f1a2b3c4d5e6f7a8b9d52',
      crmId,
      type: 'task_assigned',
      params: { title: 'Confirmar la cita del sábado', actorName: 'Marta Gómez', crmName: 'Clínica Dental Sonrisa' },
      link,
      readAt: null,
      createdAt: '2026-12-04T14:00:00.000Z',
    },
    {
      id: '665f1a2b3c4d5e6f7a8b9d53',
      crmId,
      type: 'lead_assigned',
      params: { leadName: 'Valentina Rojas', actorName: 'Marta Gómez', crmName: 'Clínica Dental Sonrisa' },
      link,
      readAt: '2026-12-02T16:00:00.000Z',
      createdAt: '2026-12-02T15:05:00.000Z',
    },
  ],
  nextCursor: null,
}
