import { Global, Module } from '@nestjs/common'
import { UNIT_OF_WORK } from '@/shared/domain/unit-of-work'
import { MongoUnitOfWork } from './mongo-unit-of-work'

@Global()
@Module({
  providers: [{ provide: UNIT_OF_WORK, useClass: MongoUnitOfWork }],
  exports: [UNIT_OF_WORK],
})
export class PersistenceModule {}
