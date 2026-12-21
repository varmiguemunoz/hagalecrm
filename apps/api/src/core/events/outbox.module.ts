import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { EventOutbox } from '@/core/events/event-outbox'
import { OUTBOX_EVENT_MODEL, OutboxEventSchema } from '@/core/events/outbox-event.schema'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: OUTBOX_EVENT_MODEL, schema: OutboxEventSchema }])],
  providers: [
    EventOutbox,
    { provide: OutboxHandlers, useValue: new OutboxHandlers() },
    {
      provide: OutboxProcessor,
      inject: [EventOutbox, OutboxHandlers],
      useFactory: (outbox: EventOutbox, handlers: OutboxHandlers) => new OutboxProcessor(outbox, handlers),
    },
  ],
  exports: [EventOutbox, OutboxHandlers, OutboxProcessor],
})
class OutboxModule {}

export { OutboxModule }
