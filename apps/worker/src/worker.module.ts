import { Inject, Module, type OnApplicationShutdown } from '@nestjs/common'
import { Queue } from 'bullmq'
import type { Redis } from 'ioredis'
import { AppModule } from '@hagalecrm/api/app.module'
import { IntakeModule } from '@hagalecrm/api/modules/intake/intake.module'
import { NotificationsModule } from '@hagalecrm/api/modules/notifications/notifications.module'
import { OutboxRelay } from '@hagalecrm/api/core/events/outbox-relay'
import { EventOutbox } from '@hagalecrm/api/core/events/event-outbox'
import { env } from '@hagalecrm/api/config/env'
import { BullmqEventQueue } from '@/bullmq-event.queue'
import { EventsWorker } from '@/events.worker'
import { IntakeWorker } from '@/intake.worker'
import { createQueueConnection, EVENTS_QUEUE, QUEUE_CONNECTION } from '@/queue.connection'
import { RelayLoop } from '@/relay.loop'
import { SchedulesWorker } from '@/schedules.worker'

const EVENTS_QUEUE_TOKEN = Symbol('EventsQueue')

@Module({
  imports: [AppModule, IntakeModule, NotificationsModule],
  providers: [
    { provide: QUEUE_CONNECTION, useFactory: () => createQueueConnection(env.REDIS_URL) },
    { provide: EVENTS_QUEUE_TOKEN, inject: [QUEUE_CONNECTION], useFactory: (connection: Redis) => new Queue(EVENTS_QUEUE, { connection }) },
    {
      provide: OutboxRelay,
      inject: [EventOutbox, EVENTS_QUEUE_TOKEN],
      useFactory: (outbox: EventOutbox, queue: Queue) => new OutboxRelay(outbox, new BullmqEventQueue(queue)),
    },
    RelayLoop,
    EventsWorker,
    IntakeWorker,
    SchedulesWorker,
  ],
})
export class WorkerModule implements OnApplicationShutdown {
  constructor(
    @Inject(EVENTS_QUEUE_TOKEN) private readonly eventsQueue: Queue,
    @Inject(QUEUE_CONNECTION) private readonly connection: Redis,
  ) {}

  async onApplicationShutdown() {
    await this.eventsQueue.close()
    this.connection.disconnect()
  }
}
