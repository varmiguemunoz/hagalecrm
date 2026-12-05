import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { COMPANY_REPOSITORY, CONTACT_REPOSITORY } from '@/modules/directory/domain/directory'
import { COMPANY_MODEL, CompanySchema, CONTACT_MODEL, ContactSchema } from './persistence/directory.schemas'
import { MongoCompanyRepository, MongoContactRepository } from './persistence/mongo-directory.repositories'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: COMPANY_MODEL, schema: CompanySchema },
      { name: CONTACT_MODEL, schema: ContactSchema },
    ]),
  ],
  providers: [
    { provide: COMPANY_REPOSITORY, useClass: MongoCompanyRepository },
    { provide: CONTACT_REPOSITORY, useClass: MongoContactRepository },
  ],
  exports: [COMPANY_REPOSITORY, CONTACT_REPOSITORY],
})
export class DirectoryPersistenceModule {}
