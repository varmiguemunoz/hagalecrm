import type { MetaConversionsStatus } from '@hagalecrm/shared'
import type { z } from 'zod'
import type { metaConversionsFormSchema } from '@/modules/conversions/lib/meta-conversions-form'

export type MetaConversionsFormInput = z.input<typeof metaConversionsFormSchema>

export type LastDelivery = { kind: 'none' } | { kind: 'sent'; at: string } | { kind: 'failed'; message: string; at: string | null }

export type DeliveryFields = Pick<MetaConversionsStatus, 'lastSentAt' | 'lastError' | 'lastErrorAt'>
