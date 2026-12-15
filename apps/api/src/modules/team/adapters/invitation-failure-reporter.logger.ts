import { Logger } from '@nestjs/common'

const logger = new Logger('Invitations')

export function logInvitationFailure(email: string, error: unknown) {
  logger.error(`Could not invite ${email}`, error instanceof Error ? error.stack : String(error))
}
