import { ActionButton } from '@/core/email/components/action-button.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type SystemAlarmData, systemAlarmContent } from '@/core/email/data/system-alarm.data'
import { renderEmail } from '@/core/email/render-email'

function systemAlarmEmail(data: SystemAlarmData) {
  const { subject, intro, detail, action, footer } = systemAlarmContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <Paragraph>{detail}</Paragraph>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { systemAlarmEmail }
