import { type IntakeResult, intakeResultSchema } from '@hagalecrm/shared'
import { Body, Controller, Param, Post, Res } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/core/http/api-contract.decorator'
import type { Response } from 'express'
import { LeadIntakeService } from '@/modules/intake/services/lead-intake.service'
import { Public } from '@/core/http/auth.decorators'

const HTTP_STATUS = { created: 201, duplicate: 200, queued: 202 } as const

@Public()
@ApiTags('Lead capture')
@Controller('intake')
class IntakeController {
  constructor(private readonly leadIntake: LeadIntakeService) {}

  @ApiContract({
    summary: 'Receive a lead from a form or a webhook',
    description:
      'The key in the URL tells which CRM gets the lead. Any JSON body is accepted: known fields such as name, phone, email, owner, value and note are read, the rest is kept as extra data. Answers 201 for a new lead, 200 for one that already existed and 202 when the lead is kept to be saved later.',
    response: intakeResultSchema,
    isPublic: true,
  })
  @Post(':key')
  async receive(
    @Param('key') key: string,
    @Body() payload: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IntakeResult> {
    const result = await this.leadIntake.receive(key, payload)
    response.status(HTTP_STATUS[result.status])
    return result
  }
}

export { IntakeController }
