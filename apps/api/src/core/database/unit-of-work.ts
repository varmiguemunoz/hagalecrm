import { AsyncLocalStorage } from 'node:async_hooks'
import { Injectable } from '@nestjs/common'
import { InjectConnection } from '@nestjs/mongoose'
import mongoose, { type Connection } from 'mongoose'

mongoose.set('transactionAsyncLocalStorage', true)

const activeWork = new AsyncLocalStorage<true>()

@Injectable()
class UnitOfWork {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  run<Result>(work: () => Promise<Result>): Promise<Result> {
    if (activeWork.getStore()) return work()
    return this.connection.transaction(() => activeWork.run(true, work))
  }
}

export { UnitOfWork }
