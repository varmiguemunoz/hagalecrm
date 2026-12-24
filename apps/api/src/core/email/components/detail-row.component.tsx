import type { CSSProperties } from 'react'
import { Link, Text } from 'react-email'
import { COLORS } from '@/core/email/components/email-colors'
import { MultilineText } from '@/core/email/components/multiline-text.component'
import type { EmailDetail } from '@/core/email/email.types'

const ROW: CSSProperties = {
  margin: 0,
  padding: '12px 0',
  borderBottom: `1px solid ${COLORS.page}`,
  fontSize: '15px',
  lineHeight: '22px',
  wordBreak: 'break-word',
}
const LABEL: CSSProperties = { color: COLORS.mutedText }
const LINK: CSSProperties = { color: COLORS.text, textDecoration: 'underline' }

function DetailRow({ label, value, href }: EmailDetail) {
  return (
    <Text style={ROW}>
      <span style={LABEL}>{`${label}: `}</span>
      <strong>
        {href ? (
          <Link href={href} style={LINK}>
            {value}
          </Link>
        ) : (
          <MultilineText>{value}</MultilineText>
        )}
      </strong>
    </Text>
  )
}

export { DetailRow }
