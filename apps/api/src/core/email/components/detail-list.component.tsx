import type { CSSProperties } from 'react'
import { Section } from 'react-email'
import { DetailRow } from '@/core/email/components/detail-row.component'
import type { EmailDetail } from '@/core/email/email.types'

interface DetailListProps {
  details: EmailDetail[]
}

const SPACING: CSSProperties = { paddingBottom: '24px' }

function DetailList({ details }: DetailListProps) {
  if (details.length === 0) return null
  return (
    <Section style={SPACING}>
      {details.map((detail, index) => (
        <DetailRow key={index} {...detail} />
      ))}
    </Section>
  )
}

export { DetailList }
