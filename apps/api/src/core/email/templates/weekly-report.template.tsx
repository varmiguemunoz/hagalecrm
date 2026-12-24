import { ActionButton } from '@/core/email/components/action-button.component'
import { DetailList } from '@/core/email/components/detail-list.component'
import { EmailLayout } from '@/core/email/components/email-layout.component'
import { Paragraph } from '@/core/email/components/paragraph.component'
import { type WeeklyReportData, weeklyReportContent } from '@/core/email/data/weekly-report.data'
import { renderEmail } from '@/core/email/render-email'

function weeklyReportEmail(data: WeeklyReportData) {
  const { subject, intro, details, action, footer } = weeklyReportContent(data)

  return renderEmail(
    subject,
    <EmailLayout language="es" title={subject} footer={footer}>
      <Paragraph>{intro}</Paragraph>
      <DetailList details={details} />
      <ActionButton href={data.link}>{action}</ActionButton>
    </EmailLayout>,
  )
}

export { weeklyReportEmail }
