import { useSyncExternalStore } from 'react'
import {
  canPromptInstall,
  installPlatformOf,
  isRunningInstalled,
  promptInstall,
  subscribeToInstallPrompt,
} from '@/modules/core/lib/pwa-install'

export function useInstallApp() {
  const canPrompt = useSyncExternalStore(subscribeToInstallPrompt, canPromptInstall)
  const isStandalone = useSyncExternalStore(subscribeToInstallPrompt, isRunningInstalled)
  const platform = installPlatformOf({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    isStandalone,
    canPrompt,
  })

  return { platform, install: promptInstall }
}
