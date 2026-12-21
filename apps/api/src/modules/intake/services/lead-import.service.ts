import { Injectable } from '@nestjs/common'
import { AuditLog } from '@/core/audit/audit-log'
import { UnitOfWork } from '@/core/database/unit-of-work'
import { chooseOwner } from '@/modules/intake/helpers/lead-owner.helper'
import { readLeadPayload } from '@/modules/intake/helpers/lead-payload.helper'
import { IntakeLeadsService } from '@/modules/intake/services/intake-leads.service'
import type { ImportLeadsCommand, ImportRowResult } from '@/modules/intake/types/lead-intake.types'

@Injectable()
class LeadImportService {
  constructor(
    private readonly leads: IntakeLeadsService,
    private readonly auditLog: AuditLog,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async import({ crmId, actorId, firstRowNumber, rows }: ImportLeadsCommand) {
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
        const taken = await this.leads.take({ crmId, actorId, origin: 'csv', fields, noteDuplicates: false })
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

export { LeadImportService }
