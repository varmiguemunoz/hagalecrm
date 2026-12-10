import { appConfig } from '@/modules/core/lib/app-config'
import { themeSchema } from '@/modules/core/theme/theme.schema'
import { themes } from '@/themes'
import type { Theme } from '@/modules/core/types/theme.types'

function readPreviewThemeName() {
  if (!import.meta.env.DEV) return null
  return new URLSearchParams(window.location.search).get('theme')
}

function loadTheme(themeName: string): Theme {
  const themeFile = themes[themeName]
  if (!themeFile) {
    const availableThemes = Object.keys(themes).join(', ')
    throw new Error(`Theme "${themeName}" does not exist. Available themes: ${availableThemes}`)
  }
  return themeSchema.parse(themeFile)
}

const activeThemeName = readPreviewThemeName() ?? appConfig.theme

export const activeTheme = loadTheme(activeThemeName)
