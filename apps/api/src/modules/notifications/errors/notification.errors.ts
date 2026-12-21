import { InvalidError } from '@/core/errors/domain-error'

const unknownRecipients = () => new InvalidError('Recipients must be users of this CRM', { reason: 'unknown_assignee' })

const newLeadRecipientsOutsideAgency = () =>
  new InvalidError('Only agency people can be added to the new-lead notices; the CRM team always gets them', {
    reason: 'not_agency_person',
  })

export { newLeadRecipientsOutsideAgency, unknownRecipients }
