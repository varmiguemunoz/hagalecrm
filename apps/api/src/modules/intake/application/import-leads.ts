import { Inject, Injectable } from '@nestjs/common'
import { chooseOwner } from '@/modules/intake/domain/lead-owner'
import { readLeadPayload } from '@/modules/intake/domain/lead-payload'
import { LEAD_INTAKE, type LeadIntake } from '@/modules/intake/ports/lead-intake'
import { AUDIT_LOG, type AuditLog } from '@/core/audit/audit-log'
import { UNIT_OF_WORK, type UnitOfWork } from '@/core/database/unit-of-work'
import { takeLead } from '@/modules/intake/application/take-lead'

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

@Injectable()
export class ImportLeads {
  constructor(
    @Inject(LEAD_INTAKE) private readonly leads: LeadIntake,
    @Inject(AUDIT_LOG) private readonly auditLog: AuditLog,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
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
      const note = reading.extras.note
      const result = await this.unitOfWork.run(async () => {
        const taken = await takeLead(this.leads, { crmId, actorId, origin: 'csv', fields, noteDuplicates: false })
        if (note && taken.status === 'created') await this.leads.addNote(crmId, taken.leadId, note)
        return taken
      })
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
