export const FONT_STACKS = {
  'Public Sans': "'Public Sans', ui-sans-serif, system-ui, sans-serif",
  'Alfa Slab One': "'Alfa Slab One', Georgia, serif",
  'Fira Sans': "'Fira Sans', ui-sans-serif, system-ui, sans-serif",
  'Fira Mono': "'Fira Mono', ui-monospace, monospace",
  'Jersey 15': "'Jersey 15', 'Fira Mono', monospace",
  Montserrat: 'Montserrat, ui-sans-serif, system-ui, sans-serif',
  'Bebas Neue': "'Bebas Neue', Impact, sans-serif",
  'Departure Mono': "'Departure Mono', ui-monospace, monospace",
} as const

export type FontName = keyof typeof FONT_STACKS

export const FONT_NAMES = Object.keys(FONT_STACKS) as [FontName, ...FontName[]]
