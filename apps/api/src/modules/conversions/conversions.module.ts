import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { env } from '@/config/env'
import { MetaConversionsClient } from '@/modules/conversions/clients/meta-conversions.client'
import { MetaConversionsController } from '@/modules/conversions/controllers/meta-conversions.controller'
import { SECRETS_KEY } from '@/modules/conversions/helpers/secret-cipher.helper'
import { MetaConversionEventRepository } from '@/modules/conversions/repositories/meta-conversion-event.repository'
import { MetaConversionsSettingsRepository } from '@/modules/conversions/repositories/meta-conversions-settings.repository'
import { META_CONVERSION_EVENT_MODEL, MetaConversionEventSchema } from '@/modules/conversions/schemas/meta-conversion-event.schema'
import {
  META_CONVERSIONS_SETTINGS_MODEL,
  MetaConversionsSettingsSchema,
} from '@/modules/conversions/schemas/meta-conversions-settings.schema'
import { MetaConversionSenderService } from '@/modules/conversions/services/meta-conversion-sender.service'
import { MetaConversionsSettingsService } from '@/modules/conversions/services/meta-conversions-settings.service'
import { ConversionsEventsSubscriber } from '@/modules/conversions/subscribers/conversions-events.subscriber'
import { LeadsModule } from '@/modules/leads/leads.module'
import { WorkspacesModule } from '@/modules/workspaces/workspaces.module'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: META_CONVERSIONS_SETTINGS_MODEL, schema: MetaConversionsSettingsSchema },
      { name: META_CONVERSION_EVENT_MODEL, schema: MetaConversionEventSchema },
    ]),
    LeadsModule,
    WorkspacesModule,
  ],
  controllers: [MetaConversionsController],
  providers: [
    { provide: SECRETS_KEY, useValue: env.SECRETS_KEY ?? null },
    MetaConversionsClient,
    MetaConversionsSettingsRepository,
    MetaConversionEventRepository,
    MetaConversionsSettingsService,
    MetaConversionSenderService,
    ConversionsEventsSubscriber,
  ],
})
class ConversionsModule {}

export { ConversionsModule }
