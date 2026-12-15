import { Global, Module } from '@nestjs/common'
import { env } from '@/config/env'
import { CLOCK, type Clock } from '@/core/time/clock'
import { REPORT_TIME_ZONE } from '@/core/time/report-time-zone'

const systemClock: Clock = () => new Date()

@Global()
@Module({
  providers: [
    { provide: CLOCK, useValue: systemClock },
    { provide: REPORT_TIME_ZONE, useValue: env.REPORT_TIMEZONE },
  ],
  exports: [CLOCK, REPORT_TIME_ZONE],
})
export class TimeModule {}
