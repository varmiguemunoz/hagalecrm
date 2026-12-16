import { isPlainObject } from '@/modules/intake/domain/plain-object'

const DFORMS_SUBMISSION_TYPE = 'form.submission'

type Payload = Record<string, unknown>

function objectOr(value: unknown): Payload {
  return isPlainObject(value) ? value : {}
}

export function isDformsSubmission(payload: Payload) {
  return payload.type === DFORMS_SUBMISSION_TYPE && isPlainObject(payload.data)
}

export function dformsLeadPayload(payload: Payload): Payload {
  const { utm: answeredUtm, ...answers } = objectOr(payload.data)
  const { utm_source: utmSource, ...utm } = isPlainObject(payload.utm) ? payload.utm : objectOr(answeredUtm)
  const formName = objectOr(payload.form).name
  const submission = objectOr(payload.submission)

  return {
    source: utmSource ?? formName,
    ...answers,
    ...utm,
    Formulario: formName,
    Calificación: submission.outcome,
    Puntaje: submission.score,
  }
}
