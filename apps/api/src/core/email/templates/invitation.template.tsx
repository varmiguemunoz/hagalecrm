import { ActionButton } from '@/core/email/components/action-button.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type InvitationData, invitationContent } from '@/core/email/data/invitation.data'
import { renderEmail } from '@/core/email/render-email'

function invitationEmail(data: InvitationData) {
  const { subject, intro, action, footer } = invitationContent(data)

  return renderEmail(
    subject,
    <EmailLayout language={data.language} title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { invitationEmail }
