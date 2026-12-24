import { ActionButton } from '@/core/email/components/action-button.component'
import { Callout } from '@/core/email/components/callout.component'
import { DetailList } from '@/core/email/components/detail-list.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type NewLeadData, newLeadContent } from '@/core/email/data/new-lead.data'
import { renderEmail } from '@/core/email/render-email'

function newLeadEmail(data: NewLeadData) {
  const { subject, intro, details, advice, action, footer } = newLeadContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <DetailList details={details} />
      <Callout>{advice}</Callout>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { newLeadEmail }
