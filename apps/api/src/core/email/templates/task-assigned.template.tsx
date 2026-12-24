import { ActionButton } from '@/core/email/components/action-button.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type TaskAssignedData, taskAssignedContent } from '@/core/email/data/task-assigned.data'
import { renderEmail } from '@/core/email/render-email'

function taskAssignedEmail(data: TaskAssignedData) {
  const { subject, intro, action, footer } = taskAssignedContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { taskAssignedEmail }
