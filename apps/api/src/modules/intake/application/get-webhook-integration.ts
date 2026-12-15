import { Inject, Injectable } from '@nestjs/common'
import { INTEGRATION_REPOSITORY, type IntegrationRepository } from '@/modules/intake/ports/integration.repository'

@Injectable()
export class GetWebhookIntegration {
  constructor(@Inject(INTEGRATION_REPOSITORY) private readonly integrations: IntegrationRepository) {}

  async execute(crmId: string) {
    return this.integrations.findByCrm(crmId)
  }
}
