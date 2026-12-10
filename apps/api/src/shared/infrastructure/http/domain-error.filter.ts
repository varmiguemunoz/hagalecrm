import type { ApiError, ApiErrorCode } from '@hagalecrm/shared'
import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus } from '@nestjs/common'
import type { Response } from 'express'
import { DomainError } from '@/shared/domain/domain-error'

const HTTP_STATUS_BY_ERROR_CODE: Record<ApiErrorCode, HttpStatus> = {
  NOT_FOUND: HttpStatus.NOT_FOUND,
  INVALID: HttpStatus.BAD_REQUEST,
  CONFLICT: HttpStatus.CONFLICT,
  FORBIDDEN: HttpStatus.FORBIDDEN,
}

@Catch(DomainError)
export class DomainErrorFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost) {
    const status = HTTP_STATUS_BY_ERROR_CODE[error.code]
    const response = host.switchToHttp().getResponse<Response>()
    const body: ApiError = { statusCode: status, code: error.code, message: error.message }

    response.status(status).json({ ...body, ...error.details })
  }
}
