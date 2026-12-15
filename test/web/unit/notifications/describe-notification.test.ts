import { describe, expect, it } from 'vitest'
import { describeNotification } from '@/modules/notifications/lib/describe-notification'
import { notificationsMessages } from '@/modules/notifications/messages'

type Key = keyof (typeof notificationsMessages)['es']

const t = (key: Key, values: Record<string, string | number> = {}) =>
  Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), notificationsMessages.es[key])

describe('describeNotification', () => {
  it('names who assigned the lead', () => {
    expect(describeNotification({ type: 'lead_assigned', params: { leadName: 'Valentina', actorName: 'Marta' } }, t)).toBe(
      'Marta te asignó a Valentina',
    )
  })

  it('works when the person who assigned it is unknown', () => {
    expect(describeNotification({ type: 'task_assigned', params: { title: 'Llamar', actorName: '' } }, t)).toBe(
      'Te asignaron la tarea "Llamar"',
    )
  })

  it('describes new leads and due tasks', () => {
    expect(describeNotification({ type: 'new_lead', params: { leadName: 'Andrés' } }, t)).toBe('Llegó un lead nuevo: Andrés')
    expect(describeNotification({ type: 'task_due', params: { title: 'Llamar' } }, t)).toBe('La tarea "Llamar" vence pronto')
  })
})
