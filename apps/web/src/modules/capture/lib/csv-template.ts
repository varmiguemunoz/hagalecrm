import type { LeadColumn } from '@/modules/capture/lib/column-mapping'

export const TEMPLATE_FILE_NAME = 'plantilla-leads.csv'
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff)
const LINE_BREAK = '\r\n'

const TEMPLATE_COLUMNS: { header: string; column: LeadColumn | 'attribute' }[] = [
  { header: 'nombre', column: 'name' },
  { header: 'telefono', column: 'phone' },
  { header: 'correo', column: 'email' },
  { header: 'empresa', column: 'company' },
  { header: 'ciudad', column: 'city' },
  { header: 'fuente', column: 'source' },
  { header: 'campana', column: 'campaign' },
  { header: 'presupuesto', column: 'attribute' },
  { header: 'mascotas', column: 'attribute' },
]

const EXAMPLE_ROWS = [
  ['Valentina Rojas', '+57 300 123 4567', 'valentina@example.com', '', 'Medellín', 'Facebook Ads', 'Diciembre', '2.500.000', '1'],
  ['Andrés Cárdenas', '3104567890', '', 'Inmobiliaria Norte', 'Bogotá', 'Google Ads', 'Arriendos', '1.800.000', '0'],
]

export const templateHeaders = () => TEMPLATE_COLUMNS.map(({ header }) => header)
export const templateTargets = () => TEMPLATE_COLUMNS.map(({ column }) => column)

function csvCell(value: string) {
  return /[",;\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

export function buildTemplateCsv() {
  const lines = [templateHeaders(), ...EXAMPLE_ROWS].map((cells) => cells.map(csvCell).join(','))
  return `${BYTE_ORDER_MARK}${lines.join(LINE_BREAK)}${LINE_BREAK}`
}

export function downloadTemplate() {
  const url = URL.createObjectURL(new Blob([buildTemplateCsv()], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = TEMPLATE_FILE_NAME
  link.click()
  URL.revokeObjectURL(url)
}
