import { InvalidError } from '@/core/errors/domain-error'

const unknownRecipients = () => new InvalidError('Recipients must be users of this CRM', { reason: 'unknown_assignee' })

export { unknownRecipients }
