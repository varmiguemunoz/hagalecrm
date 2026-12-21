import type { GuaranteeStatus } from '@/modules/dashboards/helpers/guarantee.helper'

const DAY_MS = 24 * 60 * 60 * 1000
const UNATTENDED_LIMIT = 5
const SILENCE_MS = 48 * 60 * 60 * 1000
const INTAKE_ERROR_LIMIT = 5

const UNATTENDED_AFTER_MS = DAY_MS
const INTAKE_ERRORS_WINDOW_MS = DAY_MS

type AlertKind = 'below_guarantee_pace' | 'no_leads_48h' | 'unattended_leads' | 'intake_errors'

interface Alert {
  kind: AlertKind
  crmId: string
  crmName: string
  value: number
}

interface AlertFacts {
  crmId: string
  crmName: string
  isActive: boolean
  guarantee: GuaranteeStatus | null
  lastLeadAt: Date | null
  unattended: number
  intakeErrors: number
}

function alertsFor(facts: AlertFacts, now: Date): Alert[] {
  const { crmId, crmName, isActive, guarantee, lastLeadAt, unattended, intakeErrors } = facts
  if (!isActive) return []

  const alert = (kind: AlertKind, value: number): Alert => ({ kind, crmId, crmName, value })
  const silentSince = lastLeadAt ? now.getTime() - lastLeadAt.getTime() : null
  const isSilent = silentSince === null ? guarantee !== null : silentSince > SILENCE_MS
  const hoursSilent = silentSince === null ? 0 : Math.floor(silentSince / (60 * 60 * 1000))

  return [
    guarantee?.isBelowPace ? alert('below_guarantee_pace', guarantee.deliveredThisMonth) : null,
    isSilent ? alert('no_leads_48h', hoursSilent) : null,
    unattended > UNATTENDED_LIMIT ? alert('unattended_leads', unattended) : null,
    intakeErrors >= INTAKE_ERROR_LIMIT ? alert('intake_errors', intakeErrors) : null,
  ].filter((item) => item !== null)
}

export { type Alert, UNATTENDED_AFTER_MS, INTAKE_ERRORS_WINDOW_MS, alertsFor }
