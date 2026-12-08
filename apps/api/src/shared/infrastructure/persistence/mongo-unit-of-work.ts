import { AsyncLocalStorage } from 'node:async_hooks'
import { Injectable } from '@nestjs/common'
import { InjectConnection } from '@nestjs/mongoose'
import mongoose, { type Connection } from 'mongoose'
import type { UnitOfWork } from '@/shared/domain/unit-of-work'

mongoose.set('transactionAsyncLocalStorage', true)

const activeWork = new AsyncLocalStorage<true>()

@Injectable()
export class MongoUnitOfWork implements UnitOfWork {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  run<Result>(work: () => Promise<Result>): Promise<Result> {
    if (activeWork.getStore()) return work()
    return this.connection.transaction(() => activeWork.run(true, work))
  }
}
