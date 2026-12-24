import type { CSSProperties } from 'react'
import { Text } from 'react-email'
import { COLORS } from '@/core/email/components/email-colors'

interface CalloutProps {
  children: string
}

const CALLOUT: CSSProperties = {
  margin: '0 0 16px',
  padding: '14px 16px',
  borderLeft: `4px solid ${COLORS.accent}`,
  backgroundColor: COLORS.highlight,
  fontSize: '15px',
  lineHeight: '22px',
  fontWeight: 600,
}

function Callout({ children }: CalloutProps) {
  return <Text style={CALLOUT}>{children}</Text>
}

export { Callout }
