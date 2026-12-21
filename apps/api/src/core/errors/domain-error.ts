type DomainErrorCode = 'NOT_FOUND' | 'INVALID' | 'CONFLICT' | 'FORBIDDEN'
type ErrorDetails = Record<string, unknown>

class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
    readonly details: ErrorDetails = {},
  ) {
    super(message)
  }
}

class NotFoundError extends DomainError {
  constructor(message: string, details?: ErrorDetails) {
    super('NOT_FOUND', message, details)
  }
}

class InvalidError extends DomainError {
  constructor(message: string, details?: ErrorDetails) {
    super('INVALID', message, details)
  }
}

class ConflictError extends DomainError {
  constructor(message: string, details?: ErrorDetails) {
    super('CONFLICT', message, details)
  }
}

class ForbiddenError extends DomainError {
  constructor(message: string, details?: ErrorDetails) {
    super('FORBIDDEN', message, details)
  }
}

export { ConflictError, DomainError, type DomainErrorCode, ForbiddenError, InvalidError, NotFoundError }
