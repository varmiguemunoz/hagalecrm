import { Global, Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { OutboxHandlers } from '@/core/events/outbox-handlers'
import { OutboxProcessor } from '@/core/events/outbox-processor'
import { EVENT_OUTBOX, OUTBOX_STORE, type OutboxStore } from '@/core/events/event-outbox'
import { MongoOutbox } from '@/core/events/event-outbox.mongo'
import { OUTBOX_EVENT_MODEL, OutboxEventSchema } from '@/core/events/outbox-event.schema'

@Global()
@Module({
  imports: [MongooseModule.forFeature([{ name: OUTBOX_EVENT_MODEL, schema: OutboxEventSchema }])],
  providers: [
    MongoOutbox,
    { provide: EVENT_OUTBOX, useExisting: MongoOutbox },
    { provide: OUTBOX_STORE, useExisting: MongoOutbox },
    { provide: OutboxHandlers, useValue: new OutboxHandlers() },
    {
      provide: OutboxProcessor,
      inject: [OUTBOX_STORE, OutboxHandlers],
      useFactory: (store: OutboxStore, handlers: OutboxHandlers) => new OutboxProcessor(store, handlers),
    },
  ],
  exports: [EVENT_OUTBOX, OUTBOX_STORE, OutboxHandlers, OutboxProcessor],
})
export class OutboxModule {}
