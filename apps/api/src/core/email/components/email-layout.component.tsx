import type { CSSProperties, ReactNode } from 'react'
import { Body, Container, Head, Html, Text } from 'react-email'
import { COLORS } from '@/core/email/components/email-colors'

interface EmailLayoutProps {
  language: 'es' | 'en'
  title: string
  footer: string
  children: ReactNode
}

const PAGE: CSSProperties = {
  margin: 0,
  padding: '32px 16px',
  backgroundColor: COLORS.page,
  fontFamily: 'Montserrat, Arial, sans-serif',
  color: COLORS.text,
}
const CARD: CSSProperties = { maxWidth: '560px', padding: '32px', backgroundColor: COLORS.card, borderRadius: '10px' }
const BRAND: CSSProperties = { margin: '0 0 16px', fontSize: '20px', fontWeight: 700 }
const FOOTER: CSSProperties = { margin: 0, fontSize: '13px', lineHeight: '20px', color: COLORS.mutedText }

function EmailLayout({ language, title, footer, children }: EmailLayoutProps) {
  return (
    <Html lang={language}>
      <Head>
        <title>{title}</title>
      </Head>
      <Body lang={language} style={PAGE}>
        <Container style={CARD}>
          <Text style={BRAND}>HágaleCRM</Text>
          {children}
          <Text style={FOOTER}>{footer}</Text>
        </Container>
      </Body>
    </Html>
  )
}

export { EmailLayout }
