import { type IntakeResult, intakeResultSchema } from '@hagalecrm/shared'
import { Body, Controller, Param, Post, Res } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { ApiContract } from '@/shared/infrastructure/http/api-contract.decorator'
import type { Response } from 'express'
import { ReceiveLead } from '@/modules/intake/application/receive-lead'
import { Public } from '@/shared/infrastructure/http/auth.decorators'

@Public()
@ApiTags('Lead capture')
@Controller('intake')
export class IntakeController {
  constructor(private readonly receiveLead: ReceiveLead) {}

  @ApiContract({
    summary: 'Receive a lead from a form or a webhook',
    description:
      'The key in the URL tells which CRM gets the lead. Any JSON body is accepted: known fields such as name, phone, email, owner, value and note are read, the rest is kept as extra data.',
    response: intakeResultSchema,
    isPublic: true,
  })
  @Post(':key')
  async receive(
    @Param('key') key: string,
    @Body() payload: unknown,
    @Res({ passthrough: true }) response: Response,
  ): Promise<IntakeResult> {
    const result = await this.receiveLead.execute(key, payload)
    response.status(result.status === 'created' ? 201 : 200)
    return result
  }
}
