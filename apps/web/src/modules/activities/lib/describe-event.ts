import type { Activity } from '@hagalecrm/shared'
import type { activitiesMessages } from '@/modules/activities/messages'

type MessageKey = keyof (typeof activitiesMessages)['es']
type Translate = (key: MessageKey, values?: Record<string, string | number>) => string
type NameOf = (userId: string) => string

const ORIGINS: MessageKey[] = ['manual', 'webhook', 'api', 'csv']
const CATEGORIES: MessageKey[] = ['invalid', 'duplicate', 'spam', 'not_interested', 'unreachable', 'other']

function known(keys: MessageKey[], value: string | null | undefined) {
  return keys.find((key) => key === value)
}

function translated(t: Translate, keys: MessageKey[], value: string | null | undefined) {
  const key = known(keys, value)
  return key ? t(key) : (value ?? '—')
}

export function describeEvent({ event, data }: Pick<Activity, 'event' | 'data'>, t: Translate, nameOf: NameOf) {
  switch (event) {
    case 'lead_created':
      return t('eventLeadCreated', { origin: translated(t, ORIGINS, data.origin) })
    case 'stage_changed':
      return data.fromStage
        ? t('eventStageChanged', { from: data.fromStage, to: data.toStage ?? '—' })
        : t('eventStageSet', { to: data.toStage ?? '—' })
    case 'owner_changed':
      return data.toOwnerId ? t('eventOwnerAssigned', { owner: nameOf(data.toOwnerId) }) : t('eventOwnerRemoved')
    case 'lead_discarded':
      return t('eventDiscarded', { category: translated(t, CATEGORIES, data.category) })
    case 'lead_restored':
      return t('eventRestored')
    case 'duplicate_received':
      return t('eventDuplicate', { origin: translated(t, ORIGINS, data.origin) })
    default:
      return ''
  }
}
