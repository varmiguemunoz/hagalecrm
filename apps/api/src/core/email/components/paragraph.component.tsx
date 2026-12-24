import type { CSSProperties } from 'react'
import { Text } from 'react-email'

interface ParagraphProps {
  children: string
}

const PARAGRAPH: CSSProperties = { margin: '0 0 16px', fontSize: '16px', lineHeight: '24px', wordBreak: 'break-word' }

function Paragraph({ children }: ParagraphProps) {
  return <Text style={PARAGRAPH}>{children}</Text>
}

export { Paragraph }
