import { describe, expect, it } from 'vitest'
import { parseAlertEmails } from '@/core/alerts/alert-emails.helper'
import { type Alarm, SystemAlarm } from '@/core/alerts/system-alarm'
import type { EmailSender } from '@/core/email/email-sender'
import { InMemoryClaimCache } from '@test/support/in-memory-alarm'
import { InMemoryEmailSender } from '@test/support/in-memory-team'

const outboxAlarm: Alarm = {
  kind: 'outbox_failed',
  crmId: 'crm-1',
  summary: 'El evento lead.created falló 5 veces',
  detail: 'Último error: timeout',
  path: '/crm/crm-1',
}

function setup(recipients = ['ops@hagale.test', 'miguel@hagale.test'], sender: EmailSender = new InMemoryEmailSender()) {
  const cache = new InMemoryClaimCache()
  const alarm = new SystemAlarm(sender, cache, { recipients, frontendUrl: 'https://app.hagale.test' })
  return { alarm, cache, sender }
}

class BrokenEmailSender implements EmailSender {
  async send(): Promise<void> {
    throw new Error('Resend is down')
  }
}

describe('System alarm', () => {
  it('emails every alert address with what failed and a link to look at it', async () => {
    const sender = new InMemoryEmailSender()
    const { alarm, cache } = setup(undefined, sender)

    await alarm.raise(outboxAlarm)

    expect(sender.sent.map((email) => email.to)).toEqual(['ops@hagale.test', 'miguel@hagale.test'])
    expect(sender.sent[0]?.subject).toBe('Alarma: El evento lead.created falló 5 veces')
    expect(sender.sent[0]?.text).toContain('Último error: timeout')
    expect(sender.sent[0]?.text).toContain('https://app.hagale.test/crm/crm-1')
    expect([...cache.claims.values()]).toEqual([15 * 60])
  })

  it('sends the same alarm once per window, but another CRM still gets its own', async () => {
    const sender = new InMemoryEmailSender()
    const { alarm } = setup(['ops@hagale.test'], sender)

    await alarm.raise(outboxAlarm)
    await alarm.raise(outboxAlarm)
    await alarm.raise({ ...outboxAlarm, crmId: 'crm-2' })

    expect(sender.sent).toHaveLength(2)
  })

  it('only logs when no alert address is configured', async () => {
    const sender = new InMemoryEmailSender()
    const { alarm, cache } = setup([], sender)

    await alarm.raise(outboxAlarm)

    expect(sender.sent).toEqual([])
    expect(cache.claims.size).toBe(0)
  })

  it('never throws when the email cannot be sent', async () => {
    const { alarm } = setup(['ops@hagale.test'], new BrokenEmailSender())

    await expect(alarm.raise(outboxAlarm)).resolves.toBeUndefined()
  })
})

describe('Alert emails setting', () => {
  it('reads a comma separated list and ignores blanks', () => {
    expect(parseAlertEmails(' ops@hagale.test, ,miguel@hagale.test ')).toEqual(['ops@hagale.test', 'miguel@hagale.test'])
    expect(parseAlertEmails(undefined)).toEqual([])
  })
})
