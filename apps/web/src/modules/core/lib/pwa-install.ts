import type { InstallPlatform, InstallPromptEvent, InstallSignals } from '@/modules/core/types/install.types'

const IOS_DEVICE = /iphone|ipad|ipod/i
const MAC_DESKTOP = /macintosh/i
const listeners = new Set<() => void>()
let deferredPrompt: InstallPromptEvent | null = null
let wasInstalled = false

function notify() {
  listeners.forEach((listener) => listener())
}

export function isIos({ userAgent, maxTouchPoints }: Pick<InstallSignals, 'userAgent' | 'maxTouchPoints'>) {
  return IOS_DEVICE.test(userAgent) || (MAC_DESKTOP.test(userAgent) && maxTouchPoints > 1)
}

export function installPlatformOf(signals: InstallSignals): InstallPlatform {
  if (signals.isStandalone) return 'installed'
  if (signals.canPrompt) return 'prompt'
  if (isIos(signals)) return 'ios'
  return 'unsupported'
}

export function listenForInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferredPrompt = event as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    wasInstalled = true
    notify()
  })
}

export function subscribeToInstallPrompt(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function canPromptInstall() {
  return deferredPrompt !== null
}

export function isRunningInstalled() {
  const isIosStandalone = 'standalone' in navigator && navigator.standalone === true
  return wasInstalled || isIosStandalone || window.matchMedia('(display-mode: standalone)').matches
}

export async function promptInstall() {
  if (!deferredPrompt) return false
  const prompt = deferredPrompt
  deferredPrompt = null
  notify()
  await prompt.prompt()
  const { outcome } = await prompt.userChoice
  return outcome === 'accepted'
}
