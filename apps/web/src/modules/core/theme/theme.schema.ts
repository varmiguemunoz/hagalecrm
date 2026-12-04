import { z } from 'zod'
import { FONT_NAMES } from '@/modules/core/theme/font-stacks'

const fontName = z.enum(FONT_NAMES)
const cssColor = z.string().min(1)
const cssSize = z.string().min(1)

export const themeSchema = z.object({
  colorScheme: z.enum(['light', 'dark']),
  layout: z.enum(['rail', 'topbar']),
  rootFontSize: cssSize,
  radius: cssSize,

  fonts: z.object({
    display: fontName,
    body: fontName,
    label: fontName,
    numeral: fontName,
  }),

  type: z.object({
    pageTitle: cssSize,
    sectionTitle: cssSize,
    label: cssSize,
    labelTracking: cssSize,
    numeralLarge: cssSize,
    numeralSmall: cssSize,
    displayWeight: z.number(),
    displayTracking: cssSize,
    numeralWeight: z.number(),
  }),

  colors: z.object({
    paper: cssColor,
    surface: cssColor,
    sunken: cssColor,
    ink: cssColor,
    muted: cssColor,
    line: cssColor,
    lineStrong: cssColor,
    rail: cssColor,
    railRaised: cssColor,
    railInk: cssColor,
    railMuted: cssColor,
    accent: cssColor,
    accentHover: cssColor,
    accentInk: cssColor,
    accentSoft: cssColor,
    focusRing: cssColor,
    success: cssColor,
    successSoft: cssColor,
    warning: cssColor,
    warningSoft: cssColor,
    danger: cssColor,
    dangerSoft: cssColor,
    stamp1: cssColor,
    stamp2: cssColor,
    stamp3: cssColor,
    overlayBackdrop: cssColor,
    shadowColor: cssColor,
  }),
})

export type Theme = z.infer<typeof themeSchema>
export type ThemeLayout = Theme['layout']
