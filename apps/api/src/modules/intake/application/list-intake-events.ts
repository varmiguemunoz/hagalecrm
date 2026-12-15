import { Inject, Injectable } from '@nestjs/common'
import { INTAKE_EVENT_REPOSITORY, type IntakeEventFilter, type IntakeEventRepository } from '@/modules/intake/ports/intake-event.repository'

@Injectable()
export class ListIntakeEvents {
  constructor(@Inject(INTAKE_EVENT_REPOSITORY) private readonly events: IntakeEventRepository) {}

  async execute(crmId: string, filter: IntakeEventFilter) {
    return this.events.list(crmId, filter)
  }
}
