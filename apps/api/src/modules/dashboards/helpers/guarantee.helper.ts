const DAY_MS = 24 * 60 * 60 * 1000
const PACE_TOLERANCE = 0.9

interface GuaranteeStatus {
  guaranteedLeadsPerMonth: number
  deliveredThisMonth: number
  projectedThisMonth: number
  expectedSoFar: number
  isBelowPace: boolean
}

function monthSoFar(now: Date) {
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const daysInMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate()
  const elapsedDays = Math.max((now.getTime() - from.getTime()) / DAY_MS, 1 / 24)
  return { from, to: now, daysInMonth, elapsedDays }
}

function guaranteeStatus(guaranteedLeadsPerMonth: number, deliveredThisMonth: number, now: Date): GuaranteeStatus {
  const { daysInMonth, elapsedDays } = monthSoFar(now)
  const expectedSoFar = Math.round((guaranteedLeadsPerMonth * elapsedDays) / daysInMonth)
  return {
    guaranteedLeadsPerMonth,
    deliveredThisMonth,
    projectedThisMonth: Math.round((deliveredThisMonth / elapsedDays) * daysInMonth),
    expectedSoFar,
    isBelowPace: deliveredThisMonth < expectedSoFar * PACE_TOLERANCE,
  }
}

export { type GuaranteeStatus, monthSoFar, guaranteeStatus }
