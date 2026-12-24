import { ActionButton } from '@/core/email/components/action-button.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type LeadAssignedData, leadAssignedContent } from '@/core/email/data/lead-assigned.data'
import { renderEmail } from '@/core/email/render-email'

function leadAssignedEmail(data: LeadAssignedData) {
  const { subject, intro, action, footer } = leadAssignedContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { leadAssignedEmail }
