export const INVITATION_FAILURE_REPORTER = Symbol('INVITATION_FAILURE_REPORTER')

export type InvitationFailureReporter = (email: string, error: unknown) => void
