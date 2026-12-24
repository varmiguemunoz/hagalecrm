export type InstallPlatform = 'installed' | 'prompt' | 'ios' | 'unsupported'

export interface InstallSignals {
  userAgent: string
  maxTouchPoints: number
  isStandalone: boolean
  canPrompt: boolean
}

export interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
