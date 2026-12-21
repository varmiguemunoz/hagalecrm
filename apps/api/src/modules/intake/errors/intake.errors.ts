import { ConflictError, InvalidError, NotFoundError } from '@/core/errors/domain-error'
import type { PayloadProblem } from '@/modules/intake/helpers/lead-payload.helper'

const unknownIntakeKey = () => new NotFoundError('Unknown intake key')

const invalidPayload = (problem: PayloadProblem) =>
  new InvalidError('The lead needs a valid phone or email', { reason: 'invalid_payload', problem })

const webhookNotConfigured = () => new ConflictError('Create the webhook key first', { reason: 'webhook_not_configured' })

const ownerNotInCrm = () => new InvalidError('The owner is not part of this CRM', { reason: 'unknown_owner' })

export { invalidPayload, ownerNotInCrm, unknownIntakeKey, webhookNotConfigured }
