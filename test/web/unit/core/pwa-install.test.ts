import { describe, expect, it } from 'vitest'
import { installPlatformOf, isIos } from '@/modules/core/lib/pwa-install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile Safari/604.1'
const IPAD_AS_MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'

const signals = (overrides: Partial<Parameters<typeof installPlatformOf>[0]>) => ({
  userAgent: ANDROID,
  maxTouchPoints: 5,
  isStandalone: false,
  canPrompt: false,
  ...overrides,
})

describe('install platform', () => {
  it('says the app is installed when it runs on its own window', () => {
    expect(installPlatformOf(signals({ isStandalone: true, canPrompt: true }))).toBe('installed')
  })

  it('offers the install button when the browser can prompt', () => {
    expect(installPlatformOf(signals({ canPrompt: true }))).toBe('prompt')
  })

  it('shows the Safari steps on iPhone and iPad', () => {
    expect(installPlatformOf(signals({ userAgent: IPHONE }))).toBe('ios')
    expect(isIos({ userAgent: IPAD_AS_MAC, maxTouchPoints: 5 })).toBe(true)
    expect(isIos({ userAgent: IPAD_AS_MAC, maxTouchPoints: 0 })).toBe(false)
  })

  it('says it cannot install where the browser does not support it', () => {
    expect(installPlatformOf(signals({}))).toBe('unsupported')
  })
})
