import { Injectable, Logger } from '@nestjs/common'

@Injectable()
class InvitationFailureReporterService {
  private readonly logger = new Logger('Invitations')

  report(email: string, error: unknown) {
    this.logger.error(`Could not invite ${email}`, error instanceof Error ? error.stack : String(error))
  }
}

export { InvitationFailureReporterService }
