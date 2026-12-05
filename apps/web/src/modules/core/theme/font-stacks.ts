export const FONT_STACKS = {
  Montserrat: 'Montserrat, ui-sans-serif, system-ui, sans-serif',
  'Departure Mono': "'Departure Mono', ui-monospace, monospace",
} as const

export type FontName = keyof typeof FONT_STACKS

export const FONT_NAMES = Object.keys(FONT_STACKS) as [FontName, ...FontName[]]
