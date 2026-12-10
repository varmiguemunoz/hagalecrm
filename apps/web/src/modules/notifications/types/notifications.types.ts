import type { NotificationPage } from '@hagalecrm/shared'
import type { InfiniteData } from '@tanstack/react-query'
import type { notificationsMessages } from '@/modules/notifications/messages'

export type ListData = InfiniteData<NotificationPage, string | null>

export type MessageKey = keyof (typeof notificationsMessages)['es']

export type Translate = (key: MessageKey, values?: Record<string, string | number>) => string

export type Recipients = string[] | null
