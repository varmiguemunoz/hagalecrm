import type { ExportedLead } from '@/modules/leads/services/leads-export.service'

const BYTE_ORDER_MARK = '﻿'
const FORMULA_START = /^[=+\-@\t\r]/
const NEEDS_QUOTES = /[",\n\r]/

const BASE_COLUMNS = [
  'name',
  'company',
  'phone',
  'email',
  'city',
  'source',
  'campaign',
  'stage',
  'status',
  'owner',
  'value',
  'currency',
  'origin',
  'created_at',
  'updated_at',
  'first_contacted_at',
  'qualified_at',
  'won_at',
  'lost_at',
  'discarded_at',
  'discard_category',
  'discard_reason',
]

function cell(value: string | number | null) {
  if (value === null) return ''
  const text = String(value)
  const safe = FORMULA_START.test(text) ? `'${text}` : text
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe
}

function isoOrNull(date: Date | null | undefined) {
  return date ? date.toISOString() : null
}

function attributeKeysOf(rows: ExportedLead[]) {
  return [...new Set(rows.flatMap(({ lead }) => Object.keys(lead.attributes)))]
}

function rowOf({ lead, stageName, ownerName }: ExportedLead, attributeKeys: string[]) {
  const value = lead.valueCents === null ? null : lead.valueCents / 100
  const base = [
    lead.name,
    lead.company,
    lead.phone,
    lead.email,
    lead.city,
    lead.source,
    lead.campaign,
    stageName,
    lead.status,
    ownerName,
    value,
    lead.currency,
    lead.origin,
    lead.createdAt.toISOString(),
    lead.updatedAt.toISOString(),
    isoOrNull(lead.milestones.firstContactedAt),
    isoOrNull(lead.milestones.qualifiedAt),
    isoOrNull(lead.milestones.wonAt),
    isoOrNull(lead.milestones.lostAt),
    isoOrNull(lead.discard?.discardedAt),
    lead.discard?.category ?? null,
    lead.discard?.reason ?? null,
  ]
  return [...base, ...attributeKeys.map((key) => lead.attributes[key] ?? null)]
}

function toLeadsCsv(rows: ExportedLead[]) {
  const attributeKeys = attributeKeysOf(rows)
  const lines = [[...BASE_COLUMNS, ...attributeKeys], ...rows.map((row) => rowOf(row, attributeKeys))]
  return BYTE_ORDER_MARK + lines.map((line) => line.map(cell).join(',')).join('\r\n')
}

export { toLeadsCsv }
