import { Global, Module } from '@nestjs/common'
import { UnitOfWork } from '@/core/database/unit-of-work'

@Global()
@Module({ providers: [UnitOfWork], exports: [UnitOfWork] })
class PersistenceModule {}

export { PersistenceModule }
