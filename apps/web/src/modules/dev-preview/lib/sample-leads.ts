export type SampleLeadStatus = 'new' | 'contacted' | 'qualified' | 'lost'

export interface SampleLead {
  id: string
  name: string
  source: 'webhook' | 'csv'
  status: SampleLeadStatus
  budgetInCents: number
  receivedAt: string
}

const FIRST_NAMES = ['Ana', 'Carlos', 'Luisa', 'Andrés', 'Valentina', 'Julián', 'Camila', 'Mateo', 'Sara', 'Felipe']
const LAST_NAMES = ['Restrepo', 'Gómez', 'Martínez', 'Ospina', 'Cárdenas', 'Rojas', 'Vélez']
const STATUSES: SampleLeadStatus[] = ['new', 'contacted', 'qualified', 'lost']
const FIRST_DAY = Date.UTC(2026, 10, 30, 13, 0)
const HOUR_IN_MS = 60 * 60 * 1000

function buildLead(index: number): SampleLead {
  const firstName = FIRST_NAMES[index % FIRST_NAMES.length] ?? ''
  const lastName = LAST_NAMES[(index * 3) % LAST_NAMES.length] ?? ''

  return {
    id: `lead-${index + 1}`,
    name: `${firstName} ${lastName}`,
    source: index % 3 === 0 ? 'csv' : 'webhook',
    status: STATUSES[index % STATUSES.length] ?? 'new',
    budgetInCents: (1_500_000 + ((index * 731_000) % 9_000_000)) * 100,
    receivedAt: new Date(FIRST_DAY - index * 5 * HOUR_IN_MS).toISOString(),
  }
}

export const sampleLeads = Array.from({ length: 47 }, (_, index) => buildLead(index))
