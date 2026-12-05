export const LEAD_COLUMNS = ['name', 'company', 'phone', 'email', 'city', 'source', 'campaign'] as const
export type LeadColumn = (typeof LEAD_COLUMNS)[number]
export type ColumnTarget = LeadColumn | 'attribute' | 'ignore'

export const MAX_IMPORT_ROWS = 10_000

export const COLUMN_ALIASES: Record<LeadColumn, string[]> = {
  name: ['name', 'nombre', 'full_name', 'nombre_completo', 'cliente', 'contacto'],
  company: ['company', 'empresa', 'negocio'],
  phone: ['phone', 'telefono', 'tel', 'celular', 'whatsapp', 'movil', 'mobile'],
  email: ['email', 'correo', 'correo_electronico', 'mail', 'e_mail'],
  city: ['city', 'ciudad'],
  source: ['source', 'fuente', 'origen', 'utm_source'],
  campaign: ['campaign', 'campana', 'utm_campaign'],
}

export function normalizeHeader(header: string) {
  return header
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

export function guessTargets(headers: string[]): ColumnTarget[] {
  const taken = new Set<LeadColumn>()

  return headers.map((header) => {
    const normalized = normalizeHeader(header)
    const column = LEAD_COLUMNS.find((candidate) => !taken.has(candidate) && COLUMN_ALIASES[candidate].includes(normalized))
    if (!column) return 'attribute'
    taken.add(column)
    return column
  })
}

export function buildImportRows(headers: string[], targets: ColumnTarget[], rows: string[][]) {
  return rows.map((row) => {
    const entries = headers.flatMap((header, column) => {
      const target = targets[column]
      const value = row[column] ?? ''
      if (!target || target === 'ignore' || value === '') return []
      return [[target === 'attribute' ? header.slice(0, 60) : target, value.slice(0, 1000)] as const]
    })
    return Object.fromEntries(entries)
  })
}

export function chunk<Item>(items: Item[], size: number) {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size))
}
