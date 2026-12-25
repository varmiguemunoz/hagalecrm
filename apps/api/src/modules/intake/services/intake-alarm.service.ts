import { Injectable } from '@nestjs/common'
import { SystemAlarm } from '@/core/alerts/system-alarm'
import { OrganizationRepository } from '@/modules/workspaces'

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : String(error)
}

@Injectable()
class IntakeAlarmService {
  constructor(
    private readonly alarm: SystemAlarm,
    private readonly organizations: OrganizationRepository,
  ) {}

  async invalidPayload(crmId: string, problem: string) {
    await this.raise(crmId, `El formulario envió un lead sin datos válidos (${problem})`)
  }

  async queued(cause: unknown) {
    await this.alarm.raise({
      kind: 'intake_queued',
      summary: 'Un lead del webhook quedó en espera',
      detail: `No se pudo guardar (${messageOf(cause)}). Se reintenta solo hasta que entre.`,
    })
  }

  async lost(cause: unknown) {
    await this.alarm.raise({
      kind: 'intake_failed',
      summary: 'Un lead del webhook no se pudo guardar',
      detail: `Fallaron la base de datos y la cola de espera (${messageOf(cause)}). Pide que lo envíen de nuevo.`,
    })
  }

  private async raise(crmId: string, detail: string) {
    const crmName = await this.crmNameOf(crmId)
    await this.alarm.raise({
      kind: 'intake_failed',
      crmId,
      summary: `Un lead del webhook no entró en ${crmName}`,
      detail: `${detail}. Revisa el payload en Recepciones, dentro del panel de avisos del CRM.`,
      path: `/crm/${crmId}`,
    })
  }

  private async crmNameOf(crmId: string) {
    try {
      const crm = await this.organizations.findById(crmId)
      return crm?.name ?? `el CRM ${crmId}`
    } catch {
      return `el CRM ${crmId}`
    }
  }
}

export { IntakeAlarmService }
