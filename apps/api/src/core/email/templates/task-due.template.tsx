import { ActionButton } from '@/core/email/components/action-button.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type TaskDueData, taskDueContent } from '@/core/email/data/task-due.data'
import { renderEmail } from '@/core/email/render-email'

function taskDueEmail(data: TaskDueData) {
  const { subject, intro, action, footer } = taskDueContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { taskDueEmail }
