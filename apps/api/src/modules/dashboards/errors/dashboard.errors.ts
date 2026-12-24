import { ForbiddenError } from '@/core/errors/domain-error'

const blockNotAllowed = () => new ForbiddenError('You cannot add this block to the dashboard', { reason: 'not_allowed' })

export { blockNotAllowed }
