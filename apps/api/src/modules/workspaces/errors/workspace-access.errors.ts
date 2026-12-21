import { DomainError } from '@/core/errors/domain-error'

function noWorkspaceAccessError() {
  return new DomainError('FORBIDDEN', 'You do not have access to this workspace')
}

export { noWorkspaceAccessError }
