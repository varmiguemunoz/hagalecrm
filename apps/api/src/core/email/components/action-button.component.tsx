import type { CSSProperties } from 'react'
import { Button, Section } from 'react-email'
import { COLORS } from '@/core/email/components/email-colors'

interface ActionButtonProps {
  href: string
  children: string
}

const SPACING: CSSProperties = { padding: '8px 0 24px' }
const BUTTON: CSSProperties = {
  padding: '12px 20px',
  backgroundColor: COLORS.accent,
  borderRadius: '10px',
  color: COLORS.text,
  fontSize: '16px',
  fontWeight: 600,
}

function ActionButton({ href, children }: ActionButtonProps) {
  return (
    <Section style={SPACING}>
      <Button href={href} style={BUTTON}>
        {children}
      </Button>
    </Section>
  )
}

export { ActionButton }
