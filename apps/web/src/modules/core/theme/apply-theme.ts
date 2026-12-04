import { FONT_STACKS } from '@/modules/core/theme/font-stacks'
import type { Theme } from '@/modules/core/theme/theme.schema'

function toKebabCase(name: string) {
  return name.replace(/[A-Z0-9]+/g, (match) => `-${match.toLowerCase()}`)
}

function setFontVariables(root: HTMLElement, fonts: Theme['fonts']) {
  root.style.setProperty('--app-font-display', FONT_STACKS[fonts.display])
  root.style.setProperty('--app-font-body', FONT_STACKS[fonts.body])
  root.style.setProperty('--app-font-label', FONT_STACKS[fonts.label])
  root.style.setProperty('--app-font-numeral', FONT_STACKS[fonts.numeral])
}

function setTypeVariables(root: HTMLElement, type: Theme['type']) {
  for (const [name, value] of Object.entries(type)) {
    root.style.setProperty(`--app-type-${toKebabCase(name)}`, String(value))
  }
}

function setColorVariables(root: HTMLElement, colors: Theme['colors']) {
  for (const [name, value] of Object.entries(colors)) {
    root.style.setProperty(`--app-${toKebabCase(name)}`, value)
  }
}

export function applyTheme(theme: Theme) {
  const root = document.documentElement

  root.style.colorScheme = theme.colorScheme
  root.style.fontSize = theme.rootFontSize
  root.style.setProperty('--app-radius', theme.radius)

  setFontVariables(root, theme.fonts)
  setTypeVariables(root, theme.type)
  setColorVariables(root, theme.colors)
}
