export type DomainErrorCode = 'NOT_FOUND' | 'INVALID' | 'CONFLICT'

export class DomainError extends Error {
  constructor(
    readonly code: DomainErrorCode,
    message: string,
    readonly details: Record<string, unknown> = {},
  ) {
    super(message)
  }
}
