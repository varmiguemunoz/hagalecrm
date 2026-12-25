interface PendingIntake {
  keyHash: string
  payload: unknown
  receivedAt: Date
}

interface PendingIntakeJob {
  keyHash: string
  payload: unknown
  receivedAt: string
}

export type { PendingIntake, PendingIntakeJob }
