import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { EventOutbox } from '@/core/events/event-outbox'
import { OUTBOX_EVENT_MODEL, OutboxEventSchema } from '@/core/events/outbox-event.schema'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'
import { SystemAlarm } from '@/core/alerts/system-alarm'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: OUTBOX_EVENT_MODEL, schema: OutboxEventSchema }])],
  providers: [
    EventOutbox,
    { provide: OutboxHandlers, useValue: new OutboxHandlers() },
    {
      provide: OutboxProcessor,
      inject: [EventOutbox, OutboxHandlers, SystemAlarm],
      useFactory: (outbox: EventOutbox, handlers: OutboxHandlers, alarm: SystemAlarm) =>
        new OutboxProcessor(outbox, handlers, () => new Date(), alarm),
    },
  ],
  exports: [EventOutbox, OutboxHandlers, OutboxProcessor],
})
class OutboxModule {}

export { OutboxModule }
