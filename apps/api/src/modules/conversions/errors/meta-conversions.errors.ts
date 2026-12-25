import { ConflictError } from '@/core/errors/domain-error'

const metaNotAvailable = () => new ConflictError('Meta conversions are not configured on this server', { reason: 'meta_not_available' })

export { metaNotAvailable }
