import { defineMessages } from '@/modules/core/lib/i18n'

export const pipelinesMessages = defineMessages(
  {
    templateLegend: 'Plantilla de pipeline',
    templateHint: 'Define las etapas por las que pasa cada lead. Podrás ajustarlas después.',
    rentalsName: 'Rentas',
    rentalsStages: 'Nuevo · Contactado · Calificado · Documentos · Estudio · Depósito · Mudado · Perdido',
    b2bName: 'Ventas B2B',
    b2bStages: 'Prospecto · Contactado · Reunión agendada · Propuesta enviada · Negociación · Ganado · Perdido',
    genericName: 'Genérica',
    genericStages: 'Nuevo · Contactado · Calificado · Negociación · Ganado · Perdido',
  },
  {
    templateLegend: 'Pipeline template',
    templateHint: 'Sets the stages every lead moves through. You can adjust them later.',
    rentalsName: 'Rentals',
    rentalsStages: 'New · Contacted · Qualified · Documents · Screening · Deposit · Moved in · Lost',
    b2bName: 'B2B sales',
    b2bStages: 'Prospect · Contacted · Meeting booked · Proposal sent · Negotiation · Won · Lost',
    genericName: 'Generic',
    genericStages: 'New · Contacted · Qualified · Negotiation · Won · Lost',
  },
)
