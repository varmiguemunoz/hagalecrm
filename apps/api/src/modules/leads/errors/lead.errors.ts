import { ConflictError, InvalidError, NotFoundError } from '@/core/errors/domain-error'

const leadNotFound = () => new NotFoundError('Lead not found')

const duplicateLead = (existingLeadId: string) =>
  new ConflictError('A lead with this phone or email already exists', { reason: 'duplicate_lead', existingLeadId })

const leadIsDiscarded = () => new ConflictError('Restore the lead before moving it', { reason: 'lead_discarded' })

const leadNotDiscarded = () => new ConflictError('Discard the lead before deleting it', { reason: 'lead_not_discarded' })

const unknownOwner = () => new InvalidError('The owner must be a user of this CRM', { reason: 'unknown_owner' })

const unknownStage = () => new InvalidError('The stage does not belong to this CRM', { reason: 'unknown_stage' })

const firstStageMustBeOpen = () => new InvalidError('The first stage must be an open stage')

export { duplicateLead, firstStageMustBeOpen, leadIsDiscarded, leadNotDiscarded, leadNotFound, unknownOwner, unknownStage }
