import { chooseOwner } from '@/modules/intake/domain/lead-owner'
import { readLeadPayload } from '@/modules/intake/domain/lead-payload'
import type { LeadIntake } from '@/modules/intake/domain/lead-intake'
import type { AuditLog } from '@/shared/domain/audit-log'
import { takeLead } from './take-lead'

export interface ImportLeadsCommand {
  crmId: string
  actorId: string
  firstRowNumber: number
  rows: Record<string, string>[]
}

export interface ImportRowResult {
  rowNumber: number
  status: 'created' | 'duplicate' | 'error'
  leadId: string | null
  error: string | null
}

export class ImportLeads {
  constructor(
    private readonly leads: LeadIntake,
    private readonly auditLog: AuditLog,
  ) {}

  async execute({ crmId, actorId, firstRowNumber, rows }: ImportLeadsCommand) {
    const results: ImportRowResult[] = []
    const members = await this.leads.members(crmId)

    for (const [index, row] of rows.entries()) {
      const rowNumber = firstRowNumber + index
      const reading = readLeadPayload(row)
      if (reading.problem) {
        results.push({ rowNumber, status: 'error', leadId: null, error: reading.problem })
        continue
      }
      const fields = { ...reading.fields, ownerId: chooseOwner(members, reading.extras.ownerEmail, null) }
      const result = await takeLead(this.leads, { crmId, actorId, origin: 'csv', fields, noteDuplicates: false })
      if (reading.extras.note && result.status === 'created') await this.leads.addNote(crmId, result.leadId, reading.extras.note)
      results.push({ rowNumber, ...result, error: null })
    }

    await this.auditLog.record({
      organizationId: crmId,
      actorId,
      action: 'leads.imported',
      entityType: 'lead',
      entityId: crmId,
      changes: { rows: rows.length, created: results.filter((result) => result.status === 'created').length },
    })
    return results
  }
}
