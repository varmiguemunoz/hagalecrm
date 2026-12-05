import type { IntakeResult } from '@hagalecrm/shared'
import { Body, Controller, Param, Post, Res } from '@nestjs/common'
import type { Response } from 'express'
import { ReceiveLead } from '@/modules/intake/application/receive-lead'
import { Public } from '@/shared/infrastructure/http/auth.decorators'

@Public()
@Controller('intake')
export class IntakeController {
  constructor(private readonly receiveLead: ReceiveLead) {}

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
