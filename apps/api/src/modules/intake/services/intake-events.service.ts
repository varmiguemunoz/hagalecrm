import { Injectable } from '@nestjs/common'
import { IntakeEventRepository } from '@/modules/intake/repositories/intake-event.repository'
import type { IntakeEventFilter } from '@/modules/intake/types/intake-event.types'

@Injectable()
class IntakeEventsService {
  constructor(private readonly events: IntakeEventRepository) {}

  async list(crmId: string, filter: IntakeEventFilter) {
    return this.events.list(crmId, filter)
  }
}

export { IntakeEventsService }
