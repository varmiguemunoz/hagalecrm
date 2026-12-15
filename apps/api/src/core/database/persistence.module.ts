import { Global, Module } from '@nestjs/common'
import { UNIT_OF_WORK } from '@/core/database/unit-of-work'
import { MongoUnitOfWork } from '@/core/database/unit-of-work.mongo'

@Global()
@Module({
  providers: [{ provide: UNIT_OF_WORK, useClass: MongoUnitOfWork }],
  exports: [UNIT_OF_WORK],
})
export class PersistenceModule {}
