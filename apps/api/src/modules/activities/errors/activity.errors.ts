import { InvalidError, NotFoundError } from '@/core/errors/domain-error'

const activityNotFound = () => new NotFoundError('Activity not found')

const leadNotFound = () => new NotFoundError('Lead not found')

const unknownAssignee = () => new InvalidError('Tasks can only be assigned to users of this CRM', { reason: 'unknown_assignee' })

export { activityNotFound, leadNotFound, unknownAssignee }
